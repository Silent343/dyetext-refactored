/**
 * @class Notification
 * @description Domain entity for system alerts and notifications
 */
export class Notification {
  constructor(data = {}) {
    this.id          = data.id || '';
    this.message     = data.message || '';
    this.dateTime    = data.date_time || data.dateTime || null;
    this.date_time   = this.dateTime;
    this.machineName = data.machine_name || data.textilMachine || data.textileMachine || '';
    this.machine_name= this.machineName;
    this.textilMachine = this.machineName;
    this.machine_id  = data.machine_id || '';
    this.severity    = data.severity || 'info';
    this.markAsRead  = data.mark_as_read || data.markAsRead || false;
    this.mark_as_read= this.markAsRead;
  }
}
