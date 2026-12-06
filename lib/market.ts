/**
 * 마켓 테스트 모드 (기본 ON)
 * 켜져 있으면 랜딩 · 가입 · 사전 신청 화면만 공개하고, 기존 앱 화면은 모두 잠근다.
 * 정식 오픈 시 Vercel 환경변수 MARKET_TEST_MODE=off 로 끄면 원래 앱이 열린다.
 */
export const MARKET_TEST = process.env.MARKET_TEST_MODE !== "off";

/** 마켓 테스트 동안 잠그는 기존 앱 경로 */
export const LOCKED_PREFIXES = ["/home", "/library", "/discover", "/read", "/books", "/connect", "/chat", "/resume", "/device", "/settings", "/api/questions"];

/** 출시 예정 시기 — 랜딩·완료 화면 공통 */
export const LAUNCH_LABEL = "2027년 하반기";
