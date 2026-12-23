/** Lets one thing move at a time. Whoever asks while another one moves waits, and asks again on its next frame. */
export function createTurns<Player extends object>() {
  let holder: Player | undefined;
  return {
    /** Takes the turn when it is free, and says whether this one has it. */
    take(player: Player): boolean {
      holder ??= player;
      return holder === player;
    },
    /** Gives the turn to this one, because the visitor asked for it. */
    interrupt(player: Player): void {
      holder = player;
    },
    leave(player: Player): void {
      if (holder === player) holder = undefined;
    },
  };
}
