// סטטוס הפרסום של מתכון (נקבע בשרת): PENDING = ממתין לאישור, REJECTED = לא אושר.
export const isPending = (r) => r.status === 'PENDING'
export const isRejected = (r) => r.status === 'REJECTED'
// מפורסם לכולם: אושר, או מתכון ישן בלי סטטוס
export const isPublished = (r) => !r.status || r.status === 'APPROVED'
