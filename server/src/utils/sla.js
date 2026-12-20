// Hours allowed to resolve a complaint, by priority.
export const SLA_HOURS = { urgent: 24, high: 48, medium: 120, low: 240 };

export const dueDateFor = (priority) =>
  new Date(Date.now() + SLA_HOURS[priority] * 3600 * 1000);