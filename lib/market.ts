/**
 * 마켓 테스트 모드 (기본 ON)
 * 켜져 있으면 랜딩 · 가입 · 사전 신청 화면만 공개하고, 기존 앱 화면은 모두 잠근다.
 * 미리보기·로컬은 기본 OFF. MARKET_TEST_MODE=on/off 로 강제할 수 있다.
 * 정식 오픈 시 Vercel 환경변수 MARKET_TEST_MODE=off 로 끄면 원래 앱이 열린다.
 */
const mode = process.env.MARKET_TEST_MODE;
const vercelEnv = process.env.VERCEL_ENV ?? process.env.NEXT_PUBLIC_VERCEL_ENV;
/** 운영(production)에서만 기본 ON. Vercel 미리보기 배포와 로컬 개발에서는 앱(D00 스플래시부터)이 바로 열린다. */
const isProductionSite = vercelEnv ? vercelEnv === "production" : process.env.NODE_ENV === "production";
export const MARKET_TEST = mode === "on" ? true : mode === "off" ? false : isProductionSite;

/** 마켓 테스트 동안 잠그는 기존 앱 경로 */
export const LOCKED_PREFIXES = ["/home", "/library", "/discover", "/read", "/books", "/connect", "/chat", "/resume", "/device", "/settings", "/api/questions"];

/** 출시 예정 시기 — 랜딩·완료 화면 공통 */
export const LAUNCH_LABEL = "2027년 하반기";
