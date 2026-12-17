import { useEffect, useState } from 'react';
import { Loader2 } from 'lucide-react';

const HEALTH_URL = `${import.meta.env.VITE_API_URL?.replace('/api', '')}/health`;
const POLL_INTERVAL = 3000;
const TIMEOUT = 60000;

export const WakeUpBanner = () => {
  const [show, setShow] = useState(false);

  useEffect(() => {
    let timer: ReturnType<typeof setTimeout>;
    let poll: ReturnType<typeof setInterval>;
    let giveUp: ReturnType<typeof setTimeout>;
    let done = false;

    const check = async () => {
      try {
        const res = await fetch(HEALTH_URL, { cache: 'no-store' });
        if (res.ok && !done) {
          done = true;
          setShow(false);
          clearInterval(poll);
          clearTimeout(giveUp);
        }
      } catch {
        // still waking
      }
    };

    // Show banner only if backend doesn't respond within 1.5s
    timer = setTimeout(() => {
      check().then(() => {
        if (!done) {
          setShow(true);
          poll = setInterval(check, POLL_INTERVAL);
          giveUp = setTimeout(() => {
            clearInterval(poll);
            setShow(false);
          }, TIMEOUT);
        }
      });
    }, 1500);

    return () => {
      clearTimeout(timer);
      clearInterval(poll);
      clearTimeout(giveUp);
    };
  }, []);

  if (!show) return null;

  return (
    <div className="fixed bottom-4 left-1/2 -translate-x-1/2 z-50 flex items-center gap-3 rounded-2xl bg-gray-900 dark:bg-gray-800 px-5 py-3 shadow-2xl border border-gray-700 animate-fade-in">
      <Loader2 className="h-4 w-4 text-primary-400 animate-spin flex-shrink-0" />
      <p className="text-sm text-gray-200">
        Backend is waking up on free tier — <span className="text-primary-400 font-semibold">ready in ~30s</span>
      </p>
    </div>
  );
};
