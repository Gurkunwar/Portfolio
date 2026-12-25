import { useState, useSyncExternalStore, type SubmitEvent } from 'react';
import { send } from '@emailjs/browser';
import { Input } from './ui/input';
import { StatusButton, type ActionStatus } from './ui/status-button';
import { Textarea } from './ui/textarea';

const { VITE_EMAILJS_SERVICE_ID, VITE_EMAILJS_TEMPLATE_ID, VITE_EMAILJS_PUBLIC_KEY } = import.meta.env;
const never = () => () => {};

export default function ContactForm({ email }: { email: string }) {
  const [status, setStatus] = useState<ActionStatus>('idle');
  const [sent, setSent] = useState(0);
  // Until React takes over, a native submit would put the message in the URL.
  const ready = useSyncExternalStore(never, () => true, () => false);

  async function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    if (status === 'pending') return;
    const form = Object.fromEntries(new FormData(event.currentTarget)) as Record<string, string>;
    setStatus('pending');
    try {
      await send(
        VITE_EMAILJS_SERVICE_ID,
        VITE_EMAILJS_TEMPLATE_ID,
        { from_name: form.name, from_email: form.email, email: form.email, subject: form.subject, message: form.message },
        { publicKey: VITE_EMAILJS_PUBLIC_KEY },
      );
      setStatus('success');
      setSent((count) => count + 1);
    } catch (error) {
      console.error('EmailJS error:', error);
      setStatus('error');
    }
  }

  return (
    <form onSubmit={handleSubmit}>
      {/* A new key empties the fields after a message is sent. */}
      <div key={sent} className="space-y-5">
        <div className="grid gap-5 sm:grid-cols-2">
          <Input label="Name" name="name" autoComplete="name" required />
          <Input label="Email" name="email" type="email" autoComplete="email" required />
        </div>
        <Input label="Subject" name="subject" required />
        <Textarea label="Message" name="message" minRows={5} required />
      </div>
      <StatusButton
        type="submit"
        disabled={!ready}
        status={status}
        labels={{ idle: 'Send message', pending: 'Sending', success: 'Message sent' }}
        resetAfter={4000}
        onReset={() => setStatus('idle')}
        className="mt-6 h-11! w-full sm:w-auto sm:px-8! rounded-lg! text-base!"
      />
      {status === 'error' && (
        <p role="alert" className="mt-3 text-red-600 dark:text-red-400">
          Your message was not sent. Try again, or email me at{' '}
          <a className="underline" href={`mailto:${email}`}>
            {email}
          </a>
          .
        </p>
      )}
    </form>
  );
}
