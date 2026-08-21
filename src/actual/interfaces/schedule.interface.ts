import type { APIScheduleEntity } from "@actual-app/core/server/api-models";

export type { APIScheduleEntity };

export interface IScheduleAPI {
  /** Returns all schedules. */
  getSchedules(): Promise<APIScheduleEntity[]>;

  /** Creates a new schedule and returns its ID. */
  createSchedule(schedule: Omit<APIScheduleEntity, "id">): Promise<string>;

  /** Updates an existing schedule. */
  updateSchedule(
    id: APIScheduleEntity["id"],
    fields: Partial<APIScheduleEntity>,
    resetNextDate?: boolean,
  ): Promise<string>;

  /** Deletes a schedule. */
  deleteSchedule(scheduleId: APIScheduleEntity["id"]): Promise<void>;
}
