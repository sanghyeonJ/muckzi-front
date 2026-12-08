import axios from "axios";
import { useEffect, useState } from "react";
import { API_URL } from "../api/axios";

// 이 시간 안에 응답이 오면 안내 화면 없이 바로 앱을 보여줌
const SHOW_NOTICE_DELAY = 1500;
// 실패했을 때 다시 확인하는 간격
const RETRY_INTERVAL = 3000;
// 요청 하나를 기다리는 최대 시간
const REQUEST_TIMEOUT = 10000;

function ServerWakeGate({ children }) {
  const [isReady, setIsReady] = useState(false);
  const [showNotice, setShowNotice] = useState(false);

  useEffect(() => {
    let cancelled = false;
    let retryTimer;

    // 1.5초가 지나도 응답이 없으면 안내 화면 표시
    const noticeTimer = setTimeout(() => {
      if (!cancelled) setShowNotice(true);
    }, SHOW_NOTICE_DELAY);

    const checkHealth = async () => {
      try {
        await axios.get(`${API_URL}/api/health`, { timeout: REQUEST_TIMEOUT });
        if (cancelled) return;
        clearTimeout(noticeTimer);
        setIsReady(true);
      } catch {
        if (cancelled) return;
        // 아직 서버가 안 깼으면 잠시 후 다시 확인
        retryTimer = setTimeout(checkHealth, RETRY_INTERVAL);
      }
    }

    checkHealth();

    return () => {
      cancelled = true;
      clearTimeout(noticeTimer);
      clearTimeout(retryTimer);
    }
  }, []);

  if (isReady) return children;

  // 1.5초 전에는 아무것도 안 보여줌 (빠르게 응답하면 사용자는 차이를 못 느낌)
  if(!showNotice) return null;

  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-4 px-4 text-center">
      <div className="h-10 w-10 animate-spin rounded-full border-4 border-brand-100 border-t-brand-500" />
      <p className="text-lg font-semibold text-ink">서버를 깨우는 중이에요</p>
      <p className="text-sm text-gray-500">
        무료 서버를 사용하고 있어 첫 접속 시 1~2분 정도 걸릴 수 있어요.
        <br />
        준비되면 자동으로 화면이 열려요.
      </p>
    </div>
  );
}

export default ServerWakeGate;