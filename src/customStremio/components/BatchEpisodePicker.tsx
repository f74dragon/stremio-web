import { useTranslation } from 'react-i18next';
import React, { useMemo, useState } from 'react';
import SelectMenu from './SelectMenu';
import styles from './BatchEpisodePicker.less';

type Props = {
    videos: Video[],
    onStart: (args: { episodes: Video[], providerPolicy: string }) => void,
    disabled: boolean,
};

const BatchEpisodePicker = ({ videos, onStart, disabled }: Props) => {
    const { t } = useTranslation();
    const [open, setOpen] = useState(false);
    const [selected, setSelected] = useState<Set<string>>(() => new Set());
    const [providerPolicy, setProviderPolicy] = useState('either');
    const episodes = useMemo(() => videos.filter((video) => typeof video.season === 'number' &&
        typeof video.episode === 'number' && (!video.released || Date.parse(video.released) <= Date.now())), [videos]);
    if (!episodes.length) return null;
    return (
        <section className={styles['picker']} aria-label={'Episode downloads'}>
            <button type={'button'} aria-expanded={open} onClick={() => setOpen(!open)}>{t('CUSTOM_BATCH_SELECT_EPISODES', { defaultValue: 'Select episodes to download' })}</button>
            {open ? <>
                <div className={styles['tools']}>
                    <button type={'button'} onClick={() => setSelected(new Set(episodes.map(({ id }) => id)))}>{t('CUSTOM_BATCH_SELECT_ALL', { defaultValue: 'Select all' })}</button>
                    <button type={'button'} onClick={() => setSelected(new Set())}>{t('CUSTOM_BATCH_CLEAR', { defaultValue: 'Clear' })}</button>
                    <SelectMenu label={'Provider'} value={providerPolicy} onSelect={setProviderPolicy} options={[
                        { value: 'either', label: 'Either provider' },
                        { value: 'alldebrid', label: 'AllDebrid only' },
                        { value: 'realdebrid', label: 'Real-Debrid only' }
                    ]} />
                </div>
                <div className={styles['episodes']}>
                    {episodes.map((episode) => <label key={episode.id}>
                        <input type={'checkbox'} checked={selected.has(episode.id)} onChange={(event) => {
                            const next = new Set(selected);
                            if (event.target.checked) next.add(episode.id); else next.delete(episode.id);
                            setSelected(next);
                        }} />
                        <span>{`S${episode.season}E${episode.episode} · ${episode.title || 'Episode'}`}</span>
                    </label>)}
                </div>
                <button type={'button'} disabled={disabled || !selected.size} onClick={() => {
                    onStart({ episodes: episodes.filter(({ id }) => selected.has(id)).map((episode) => ({ ...episode, href: episode.deepLinks.metaDetailsStreams })), providerPolicy });
                    setOpen(false);
                }}>{`Find sources for ${selected.size} episodes`}</button>
            </> : null}
        </section>
    );
};
export default BatchEpisodePicker;
