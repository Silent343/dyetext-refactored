/**
 * @class MachineInformation
 * @description Domain entity for machine telemetry/operational data
 */
export class MachineInformation {
  constructor(data = {}) {
    this.id            = data.id || '';
    this.timeSpent     = data.time_spent     || data.timeSpent     || '00:00:00';
    this.time_spent    = this.timeSpent;
    this.dayProgress   = data.day_progress   || data.dayProgress   || 0;
    this.failureRate   = data.failure_rate   || data.failureRate   || 0;
    this.amountFailure = data.amount_failure || data.amountFailure || 0;
    this.userId        = data.user_id        || data.userId        || '';
    this.user_id       = this.userId;
    this.temperature   = data.temperature    || 0;
    this.vibration     = data.vibration      || 0;
    this.energy        = data.energy         || 0;
    this.speed         = data.speed          || 0;
  }
}
