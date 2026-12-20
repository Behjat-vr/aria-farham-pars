import {sqliteTable,text} from "drizzle-orm/sqlite-core";
export const bookings=sqliteTable("bookings",{
 slot:text().primaryKey(),code:text().notNull().unique(),phone:text().notNull(),name:text().notNull(),car:text().notNull(),service:text().notNull(),nationalId:text(),notes:text(),acceptedAt:text(),termsText:text(),status:text()
})
