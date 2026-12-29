export function supportReplyPayload(message: string, file: File | null) {
  if (!message.trim() && (!file || file.size === 0))
    throw new Error('Enter a message or attach a file');
  const body = new FormData();
  body.set('message', message.trim());
  if (file && file.size > 0) body.set('file', file);
  return body;
}
