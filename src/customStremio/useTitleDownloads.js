const React = require('react');
const useDownloadRecords = require('stremio/customStremio/useDownloadRecords');
const { createDownload } = require('stremio/customStremio/localBackendClient');
const { getDownloadActionError } = require('stremio/customStremio/downloadRecordPresentation');
const {
    SAFE_BATCH_READINESS,
    createBatchDownloadSession,
    assignBatchDownloadSource,
    removeBatchDownloadAssignment,
    markBatchDownloadAssignmentSubmitted,
    markBatchVerificationAttempt,
    getNextUnassignedBatchEpisode,
    getBatchDownloadAssignments,
    readBatchDownloadSession,
    writeBatchDownloadSession
} = require('stremio/customStremio/batchDownloadSelection');

const useTitleDownloads = ({ metaItemContent, streamPath, video, urlParams, navigate }) => {
    const titleDownloadsMetaId = metaItemContent?.id ?? null;
    const [batchDownloadSession, setBatchDownloadSession] = React.useState(() => {
        try {
            return readBatchDownloadSession(typeof window === 'undefined' ? null : window.sessionStorage, urlParams.id);
        } catch {
            return null;
        }
    });
    const [batchQueueState, setBatchQueueState] = React.useState(null);
    const [batchAutomationStatus, setBatchAutomationStatus] = React.useState(null);
    const updateBatchDownloadSession = React.useCallback((session) => {
        setBatchDownloadSession(session);
        try {
            writeBatchDownloadSession(typeof window === 'undefined' ? null : window.sessionStorage, session);
        } catch {
            // Keep the current batch working in memory when session storage is unavailable.
        }
    }, []);
    const {
        items: titleDownloadRecords,
        initialLoading: titleDownloadsInitialLoading,
        refreshing: titleDownloadsRefreshing,
        error: titleDownloadsError,
        actionStates: titleDownloadActions,
        actionErrors: titleDownloadActionErrors,
        refresh: loadTitleDownloads,
        onDownloadCreated: handleDownloadCreated,
        pause: handlePauseDownload,
        resume: handleResumeDownload,
        cancel: handleCancelDownload,
        retry: handleRetryDownload,
        play: handlePlayDownload,
        remove: handleRemoveDownloadRecord,
        removeMedia: handleDeleteDownloadMedia
    } = useDownloadRecords({
        metaId: titleDownloadsMetaId,
        enabled: Boolean(titleDownloadsMetaId)
    });
    React.useEffect(() => {
        try {
            setBatchDownloadSession(readBatchDownloadSession(typeof window === 'undefined' ? null : window.sessionStorage, urlParams.id));
        } catch {
            setBatchDownloadSession(null);
        }
        setBatchQueueState(null);
        setBatchAutomationStatus(null);
    }, [urlParams.id]);
    React.useEffect(() => {
        if (!batchQueueState?.complete) {
            return undefined;
        }
        const timeoutId = setTimeout(() => setBatchQueueState(null), 5000);
        return () => clearTimeout(timeoutId);
    }, [batchQueueState?.complete]);
    const loadBatchEpisode = React.useCallback((videoId) => {
        navigate('/detail/' + encodeURIComponent(urlParams.type) + '/' + encodeURIComponent(urlParams.id) + (videoId ? '/' + encodeURIComponent(videoId) : ''), { replace: true });
    }, [navigate, urlParams.id, urlParams.type]);
    const currentBatchEpisode = React.useMemo(() => getNextUnassignedBatchEpisode(batchDownloadSession), [batchDownloadSession]);
    const currentBatchEpisodeIsManual = Boolean(currentBatchEpisode &&
        (batchDownloadSession?.manualSelectionEpisodeIds || []).includes(currentBatchEpisode.id));

    React.useEffect(() => {
        if (batchDownloadSession?.status !== 'collecting' || !currentBatchEpisode) {
            return;
        }
        setBatchAutomationStatus({ stage: currentBatchEpisodeIsManual ? 'manual' : 'preparing' });
        if (streamPath?.id !== currentBatchEpisode.id) {
            loadBatchEpisode(currentBatchEpisode.id);
        }
    }, [batchDownloadSession?.status, currentBatchEpisode, currentBatchEpisodeIsManual, loadBatchEpisode, streamPath?.id]);
    const startBatchDownload = React.useCallback(({ episodes, providerPolicy }) => {
        const session = createBatchDownloadSession({
            metaId: titleDownloadsMetaId,
            parentTitle: metaItemContent?.name,
            episodes,
            providerPolicy
        });
        if (session.episodes.length === 0) {
            return;
        }
        updateBatchDownloadSession(session);
        setBatchQueueState(null);
        setBatchAutomationStatus({ stage: 'preparing' });
        loadBatchEpisode(session.episodes[0].id);
    }, [titleDownloadsMetaId, metaItemContent?.name, updateBatchDownloadSession, loadBatchEpisode]);
    const selectBatchDownloadSource = React.useCallback((candidate) => {
        if (!batchDownloadSession || !video?.id || !candidate?.payload || !SAFE_BATCH_READINESS.has(candidate.readiness)) {
            return;
        }
        const nextSession = assignBatchDownloadSource(batchDownloadSession, video.id, candidate);
        updateBatchDownloadSession(nextSession);
        const nextEpisode = getNextUnassignedBatchEpisode(nextSession);
        if (nextEpisode) {
            setBatchAutomationStatus({ stage: 'preparing' });
            loadBatchEpisode(nextEpisode.id);
        }
    }, [batchDownloadSession, video?.id, updateBatchDownloadSession, loadBatchEpisode]);
    const changeBatchDownloadSource = React.useCallback((videoId) => {
        if (!batchDownloadSession) {
            return;
        }
        const episode = batchDownloadSession.episodes.find(({ id }) => id === videoId);
        if (!episode) {
            return;
        }
        updateBatchDownloadSession(removeBatchDownloadAssignment(batchDownloadSession, videoId));
        setBatchAutomationStatus({ stage: 'manual' });
        loadBatchEpisode(episode.id);
    }, [batchDownloadSession, updateBatchDownloadSession, loadBatchEpisode]);
    const chooseBatchSourceManually = React.useCallback(() => {
        if (!batchDownloadSession || !currentBatchEpisode) {
            return;
        }
        updateBatchDownloadSession({
            ...batchDownloadSession,
            manualSelectionEpisodeIds: Array.from(new Set([
                ...(batchDownloadSession.manualSelectionEpisodeIds || []),
                currentBatchEpisode.id
            ]))
        });
        setBatchAutomationStatus({ stage: 'manual' });
    }, [batchDownloadSession, currentBatchEpisode, updateBatchDownloadSession]);
    const recordBatchVerificationAttempt = React.useCallback((candidate) => {
        if (!batchDownloadSession || !video?.id) {
            return;
        }
        updateBatchDownloadSession(markBatchVerificationAttempt(batchDownloadSession, video.id, candidate));
    }, [batchDownloadSession, updateBatchDownloadSession, video?.id]);
    const cancelBatchDownload = React.useCallback(() => {
        updateBatchDownloadSession(null);
        setBatchQueueState(null);
        setBatchAutomationStatus(null);
        loadBatchEpisode(null);
    }, [updateBatchDownloadSession, loadBatchEpisode]);
    const queueBatchDownloads = React.useCallback(async () => {
        const assignments = getBatchDownloadAssignments(batchDownloadSession)
            .filter(({ assignment }) => !assignment.submitted);
        if (assignments.length === 0 || batchQueueState?.queueing) {
            return;
        }
        setBatchQueueState({ queueing: true, completed: 0, total: assignments.length, errors: [] });
        const errors = [];
        let nextSession = batchDownloadSession;
        for (let index = 0; index < assignments.length; index += 1) {
            const { episode, assignment } = assignments[index];
            try {
                const record = await createDownload(assignment.payload);
                handleDownloadCreated(record);
                nextSession = markBatchDownloadAssignmentSubmitted(nextSession, episode.id, record);
                updateBatchDownloadSession(nextSession);
            } catch (error) {
                errors.push({ episode, message: getDownloadActionError(error, 'Could not connect to the download service. Open Downloads settings to check its health.') });
            }
            setBatchQueueState({ queueing: true, completed: index + 1, total: assignments.length, errors: [...errors] });
        }
        const allSubmitted = getBatchDownloadAssignments(nextSession).every(({ assignment }) => assignment.submitted);
        if (errors.length === 0 && allSubmitted) {
            updateBatchDownloadSession(null);
            setBatchQueueState({ queueing: false, completed: assignments.length, total: assignments.length, errors: [], complete: true });
            setBatchAutomationStatus(null);
            loadBatchEpisode(null);
        } else {
            setBatchQueueState({ queueing: false, completed: assignments.length, total: assignments.length, errors });
        }
    }, [batchDownloadSession, batchQueueState?.queueing, handleDownloadCreated, updateBatchDownloadSession, loadBatchEpisode]);
    return { titleDownloadRecords, titleDownloadsMetaId, titleDownloadsInitialLoading, titleDownloadsRefreshing, titleDownloadsError, titleDownloadActions, titleDownloadActionErrors, loadTitleDownloads, handleDownloadCreated, handlePauseDownload, handleResumeDownload, handleCancelDownload, handleRetryDownload, handlePlayDownload, handleRemoveDownloadRecord, handleDeleteDownloadMedia, batchDownloadSession, batchAutomationStatus, batchQueueState, currentBatchEpisode, currentBatchEpisodeIsManual, startBatchDownload, selectBatchDownloadSource, recordBatchVerificationAttempt, setBatchAutomationStatus, chooseBatchSourceManually, changeBatchDownloadSource, cancelBatchDownload, queueBatchDownloads };
};
module.exports = useTitleDownloads;
