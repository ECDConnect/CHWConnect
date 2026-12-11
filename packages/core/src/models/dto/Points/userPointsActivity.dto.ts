export interface UserPointsAcitivtyDto {
  pointsActivityId: string;
  month: number;
  year: number;
  pointsTotal: number;
  timesScored: number;
  activityName: string;
  todoDescription: string;
  maxMonthlyPoints?: number;
  /**
   * When set, the client should display this activity as a percentage complete (e.g. 100%)
   * instead of the raw `timesScored` count. Populated for the pregnant-client screening
   * activities in a month where the CHW had no clients to screen.
   */
  completionPercentage?: number;
}
