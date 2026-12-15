import { useEffect, useRef, useState } from 'react';
import composerBg from '../../assets/figma/comment-composer-bg.svg';
import iconCamera from '../../assets/figma/icon-comment-camera.svg';
import iconGif from '../../assets/figma/icon-comment-gif.svg';
import sendCircle from '../../assets/figma/icon-comment-send-circle.svg';
import iconSend from '../../assets/figma/icon-comment-send.svg';
import { coachAvatar, COACH_FIRST_NAME, findPerson } from '../../data/mock';
import { commentKey, seededComments } from '../../lib/comments';
import type { FormResponse } from '../../lib/responses';
import { useStore } from '../../state/store';
import { Avatar } from '../Avatar';
import { Modal } from '../Modal';

/**
 * Comments on one form response (Figma `4980:479018`, the user's call): "Comments (N)", the thread (avatar, the
 * author's name in bold followed by the text, the date under it), then a composer bar with camera and GIF buttons,
 * "Add a comment..", and the round send button. The thread is the form response's, which the client sees in the app
 * (Spec 4 AC3.7); commenting never completes the to-do. Photos and GIFs are not in the demo, so those buttons toast.
 */
export function CommentsDialog({
  clientId,
  form,
  response,
  onClose,
}: {
  clientId: string;
  form: string;
  response: Pick<FormResponse, 'on' | 'latest' | 'reviewed'>;
  onClose: () => void;
}) {
  const { state, addComment, showToast } = useStore();
  const client = findPerson(clientId);
  const key = commentKey(clientId, form, response.on);
  const comments = [...seededComments(clientId, form, response), ...(state.responseComments[key] ?? [])];
  const [text, setText] = useState('');
  const list = useRef<HTMLOListElement>(null);
  const input = useRef<HTMLInputElement>(null);
  // No scroll on focus: the composer's shadow bleed would otherwise scroll the popup body.
  useEffect(() => input.current?.focus({ preventScroll: true }), []);
  // A new comment lands at the bottom, so the thread follows it.
  useEffect(() => {
    list.current?.scrollTo({ top: list.current.scrollHeight });
  }, [comments.length]);

  const send = () => {
    const t = text.trim();
    if (!t) return;
    addComment(key, t);
    setText('');
    showToast(`Comment added to ${client?.firstName ?? 'the client'}’s ${form} response`);
  };

  const header = (
    <h2 className="shrink-0 px-[25px] pb-[30px] pt-6 text-[16px] font-semibold leading-normal text-ink">Comments ({comments.length})</h2>
  );

  return (
    <Modal title={`Comments (${comments.length})`} header={header} width={550} radius={5} onClose={onClose} closeOnBackdrop>
      {/* Clipped, so the composer background's lower shadow bleed never adds to the popup's height. */}
      <div className="flex h-[520px] flex-col overflow-clip rounded-b-[5px]">
        <ol ref={list} className="scroll-thin flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto px-[25px] pb-4">
          {comments.length === 0 && <li className="pt-2 text-[13px] leading-normal text-ink-muted">No comments on this response yet.</li>}
          {comments.map((c) => {
            const coach = c.author === 'coach';
            const name = coach ? COACH_FIRST_NAME : client?.name ?? 'Client';
            return (
              <li key={c.id} className="flex items-start gap-[11px]">
                <Avatar name={name} src={coach ? coachAvatar : client?.avatar} size={20} />
                <div className="flex min-w-0 flex-1 flex-col gap-[5px]">
                  <p className="text-[14px] leading-normal text-ink">
                    <span className="font-bold">{name}</span> {c.text}
                  </p>
                  <span className="text-[10px] font-semibold leading-normal text-[#979797]">{c.when}</span>
                </div>
              </li>
            );
          })}
        </ol>
        {/* The composer bar: its Figma background carries the soft top shadow (bleed kept as exported). */}
        <form
          className="relative m-0 h-[46px] shrink-0"
          onSubmit={(e) => {
            e.preventDefault();
            send();
          }}
        >
          <span aria-hidden className="pointer-events-none absolute inset-0">
            <span className="absolute inset-[-34.78%_-2.55%_-34.78%_-3.27%]">
              <img src={composerBg} alt="" className="block size-full max-w-none" />
            </span>
          </span>
          <div className="absolute inset-y-0 left-[10px] right-[46px] flex items-center gap-[10px]">
            <button
              type="button"
              aria-label="Add a photo"
              onClick={() => showToast('Photos in comments are not in the demo')}
              className="flex size-[26px] shrink-0 items-center justify-center rounded-[4px] bg-[#f5f5f6] hover:bg-surface-secondary"
            >
              <img src={iconCamera} alt="" width={12} height={10.5} />
            </button>
            <button
              type="button"
              aria-label="Add a GIF"
              onClick={() => showToast('GIFs in comments are not in the demo')}
              className="flex size-[26px] shrink-0 items-center justify-center rounded-[4px] bg-[#f5f5f6] hover:bg-surface-secondary"
            >
              <img src={iconGif} alt="" width={18} height={14.85} />
            </button>
            <input
              ref={input}
              value={text}
              onChange={(e) => setText(e.target.value)}
              placeholder="Add a comment.."
              aria-label="Add a comment"
              className="min-w-0 flex-1 bg-transparent text-[13px] tracking-[-0.2px] text-ink outline-none placeholder:text-[#ccc]"
            />
          </div>
          <button
            type="submit"
            aria-label="Send comment"
            disabled={!text.trim()}
            className="absolute bottom-[10px] right-[10px] size-[26px] disabled:cursor-default disabled:opacity-50"
          >
            <img src={sendCircle} alt="" width={26} height={26} className="absolute inset-0" />
            <img src={iconSend} alt="" width={11.375} height={10.81} className="absolute left-[8.45px] top-[7.8px]" />
          </button>
        </form>
      </div>
    </Modal>
  );
}
