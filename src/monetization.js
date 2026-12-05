// Web V1.0 deliberately has no ad SDK or billing provider. Native builds can
// implement these asynchronous boundaries without altering puzzle solvability.
export const monetization = Object.freeze({
  rewardedAvailable: false,
  purchasesAvailable: false,
  interstitialsAvailable: false,
  async showRewarded(){return {rewarded:false,reason:'unavailable'};},
  async purchase(){return {purchased:false,reason:'unavailable'};},
  async showInterstitial(){return {shown:false,reason:'unavailable'};},
});
// A native provider must only consider interstitials between completed rounds,
// never during a puzzle or retry; require at least three completed rounds and
// at least 180 seconds since any previous interstitial.
export function canConsiderInterstitial({roundsSinceLast,secondsSinceLast,atLevelEnd}){
  return atLevelEnd===true&&roundsSinceLast>=3&&secondsSinceLast>=180;
}
