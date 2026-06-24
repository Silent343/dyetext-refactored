/**
 * @class AssignUser
 * @description Domain entity representing an assigned user / team member
 */
export class AssignUser {
  constructor(data = {}) {
    this.id                = data.id || '';
    this.name              = data.name || '';
    this.email             = data.email || '';
    this.phone             = data.phone || '';
    this.startDate         = data.start_date || data.startDate || '';
    this.start_date        = this.startDate;
    this.plant             = data.plant || '';
    this.role              = data.role || '';
    this.permission        = data.permission || '';
    this.cardId            = data.card_id || data.cardId || '';
    this.subscriptionActive= data.subscription_active || data.subscriptionActive || false;
  }
}
