import { CHAPTERS } from '../data';

export default function ChapterLabel({ chapter }) {
  return (
    <div id="lab">
      <small>CH. 0{chapter + 1}</small>
      <span>{CHAPTERS[chapter]}</span>
    </div>
  );
}
