import { screenshotImageUrl } from '../api/client';
import type { TimelineItem } from '../api/types';

const KIND_LABEL: Record<TimelineItem['kind'], string> = {
  event: 'Event',
  screenshot: 'Screenshot',
  summary: 'AI Summary',
};

export function TimelineEntry({ item }: { item: TimelineItem }) {
  return (
    <div className={`timeline-entry timeline-entry--${item.kind}`}>
      <div className="timeline-entry__time">{new Date(item.timestamp).toLocaleTimeString()}</div>
      <div className="timeline-entry__body">
        <span className="timeline-entry__badge">{KIND_LABEL[item.kind]}</span>
        {item.type && <span className="timeline-entry__type">{item.type}</span>}
        {item.description && <p className="timeline-entry__description">{item.description}</p>}
        {(item.title || item.url) && (
          <p className="timeline-entry__page">
            {item.title} <span className="timeline-entry__url">{item.url}</span>
          </p>
        )}
        {item.screenshot_url && (
          <img
            className="timeline-entry__thumb"
            src={screenshotImageUrl(item.screenshot_url)}
            alt={item.title ?? 'screenshot'}
          />
        )}
      </div>
    </div>
  );
}
