const React = require('react');
const PropTypes = require('prop-types');
const { default: UpstreamStream } = require('stremio/routes/Details/Streams/Stream');
const useStreamingServer = require('stremio/common/useStreamingServer');
const { useProfile } = require('stremio/common');
const { isSourceReadinessBlocked } = require('stremio/customStremio/debridSourceReadiness');
const styles = require('./SourceCard.less');

// Keep the upstream play/menu behavior while routing downloads through our single backend.
const Stream = (props) => {
    const profile = useProfile();
    const streamingServer = useStreamingServer();
    const { downloadRecord: record, downloadAction, batchSelectionMode, batchSourceEligible,
        batchSourceVerifiable, isAvailabilityChecking, isDownloadPending, sourceReadiness } = props;
    const completed = record?.status === 'completed';
    const blocked = isSourceReadinessBlocked(sourceReadiness);
    const disabled = Boolean(downloadAction || isDownloadPending || isAvailabilityChecking ||
        (batchSelectionMode ? !batchSourceEligible && !batchSourceVerifiable : record ? !completed : blocked || !props.downloadPayload));
    const label = isAvailabilityChecking ? 'Checking availability…' : batchSelectionMode ?
        batchSourceEligible ? 'Use for batch' : 'Verify first' :
        downloadAction === 'play' ? 'Opening…' : completed ? 'Play download' : record ? 'Downloading' :
            isDownloadPending ? 'Adding…' : blocked ? 'Verify availability first' : 'Download';
    const onDownload = () => {
        if (disabled) return;
        if (batchSelectionMode) {
            if (batchSourceEligible) props.onSelectBatchSource?.();
            else props.onVerifyBatchSource?.();
        } else if (completed) props.onPlayDownload?.(record.id);
        else props.onDownloadPlaceholder?.(props.downloadPayload);
    };
    const stream = { ...props.originalStream, name: props.name, description: props.description,
        thumbnail: props.thumbnail, progress: props.progress, deepLinks: props.deepLinks };
    return (
        <article className={styles['source-card']}>
            <UpstreamStream stream={stream} playerType={profile.settings.playerType} downloadsEnabled={false}
                streamingServer={streamingServer} addonName={props.addonName} videoId={props.videoId}
                videoReleased={props.videoReleased} card={true} />
            <div className={styles['actions']}>
                <span>{props.debridProvider === 'unknown' ? props.addonName : props.debridProvider}</span>
                <button type={'button'} disabled={disabled} onClick={onDownload}>{label}</button>
            </div>
            {props.downloadActionError ? <p role={'alert'}>{props.downloadActionError}</p> : null}
            {props.availabilityCheckError ? <p role={'alert'}>{props.availabilityCheckError}</p> : null}
        </article>
    );
};

Stream.propTypes = {
    originalStream: PropTypes.object,
    name: PropTypes.string, description: PropTypes.string, thumbnail: PropTypes.string,
    progress: PropTypes.number, deepLinks: PropTypes.object, addonName: PropTypes.string,
    videoId: PropTypes.string, videoReleased: PropTypes.string, debridProvider: PropTypes.string,
    downloadPayload: PropTypes.object, downloadRecord: PropTypes.object, downloadAction: PropTypes.string,
    downloadActionError: PropTypes.string, sourceReadiness: PropTypes.string, batchSelectionMode: PropTypes.bool,
    batchSourceEligible: PropTypes.bool, batchSourceVerifiable: PropTypes.bool, isAvailabilityChecking: PropTypes.bool,
    isDownloadPending: PropTypes.bool, availabilityCheckError: PropTypes.string,
    onSelectBatchSource: PropTypes.func, onVerifyBatchSource: PropTypes.func,
    onPlayDownload: PropTypes.func, onDownloadPlaceholder: PropTypes.func
};
Stream.Placeholder = () => <div className={styles['placeholder']} aria-busy={'true'} />;
module.exports = Stream;
