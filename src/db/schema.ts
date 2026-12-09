import {
    index,
    pgEnum,
    pgTable,
    text,
    timestamp,
    uuid,
    varchar,
    boolean,
} from "drizzle-orm/pg-core";

export const userRoleEnum = pgEnum("user_role", [
  "admin",
  "agent",
]);

export type UserRole = (typeof userRoleEnum.enumValues)[number]

export const ticketStatusEnum = pgEnum("ticket_status", [
  "open",
  "in_progress",
  "resolved",
  "closed",
]);

export type TicketStatus = (typeof ticketStatusEnum.enumValues)[number]

export const ticketPriorityEnum = pgEnum("ticket_priority", [
  "low",
  "medium",
  "high",
  "urgent",
]);

export type TicketPriority = (typeof ticketPriorityEnum.enumValues)[number]

export const activityTypeEnum = pgEnum("activity_type", [
  "ticket_created",
  "ticket_assigned",
  "status_changed",
  "priority_changed",
  "comment_added",
  "title_changed",
  "description_changed",
  "category_changed",
  "requester_changed",
  "ticket_archived",
  "ticket_restored",
])

export const users = pgTable("users", {
  id: uuid("id").defaultRandom().primaryKey(),

  name: varchar("name", {
      length: 150,
  }).notNull(),

  email: varchar("email", {
      length: 255,
  })
      .notNull()
      .unique(),

  role: userRoleEnum("role").notNull().default("agent"),

  isActive: boolean("is_active").notNull().default(true),

  passwordHash: text("password_hash").notNull(),

  createdAt: timestamp("created_at", {
      withTimezone: true,
  })
      .defaultNow()
      .notNull(),

  updatedAt: timestamp("updated_at", {
      withTimezone: true,
  })
      .defaultNow()
      .$onUpdate(() => new Date())
      .notNull(),
});

export const categories = pgTable("categories", {
  id: uuid("id").defaultRandom().primaryKey(),

  name: varchar("name", {
    length: 100,
  })
    .notNull()
    .unique(),

  description: text("description"),

  createdAt: timestamp("created_at", {
    withTimezone: true,
  })
    .defaultNow()
    .notNull(),

  updatedAt: timestamp("updated_at", {
    withTimezone: true,
  })
    .defaultNow()
    .$onUpdate(() => new Date())
    .notNull(),
});

export const requesters = pgTable( "requesters", {
  id: uuid("id").defaultRandom().primaryKey(),

  name: varchar("name", {
    length: 150,
  }).notNull(),

  email: varchar("email", {
      length: 255,
  })
      .notNull()
      .unique(),

  department: varchar("department", {
    length: 150,
  }).notNull(),

  createdAt: timestamp("created_at", {
    withTimezone: true,
  })
    .defaultNow()
    .notNull(),

  updatedAt: timestamp("updated_at", {
    withTimezone: true,
  })
    .defaultNow()
    .$onUpdate(() => new Date())
    .notNull(),
});

export const tickets = pgTable(
  "tickets",
  {
    id: uuid("id").defaultRandom().primaryKey(),

    title: varchar("title", {
      length: 200,
    }).notNull(),

    description: text("description").notNull(),

    status: ticketStatusEnum("status").default("open").notNull(),

    priority: ticketPriorityEnum("priority").default("medium").notNull(),

    requesterId: uuid("requester_id")
      .notNull()
      .references(() => requesters.id, {
        onDelete: "restrict",
      }),

    assignedAgentId: uuid("assigned_agent_id")
      .notNull()
      .references(() => users.id, {
        onDelete: "restrict",
      }),

    categoryId: uuid("category_id")
      .notNull()
      .references(() => categories.id, {
        onDelete: "restrict",
      }),

    createdByUserId: uuid("created_by_user_id")
      .notNull()
      .references(() => users.id, {
        onDelete: "restrict",
      }),

    createdAt: timestamp("created_at", {
      withTimezone: true,
    })
      .defaultNow()
      .notNull(),

    updatedAt: timestamp("updated_at", {
      withTimezone: true,
    })
      .defaultNow()
      .$onUpdate(() => new Date())
      .notNull(),

    resolvedAt: timestamp("resolved_at", {
      withTimezone: true,
    }),

    closedAt: timestamp("closed_at", {
      withTimezone: true,
    }),

    isArchived: boolean("is_archived")
      .notNull()
      .default(false),
  },
  (table) => [
    index("tickets_requester_id_idx").on(table.requesterId),
    index("tickets_assigned_agent_id_idx").on(table.assignedAgentId),
    index("tickets_category_id_idx").on(table.categoryId),
    index("tickets_created_by_user_id_idx").on(table.createdByUserId),
    index("tickets_status_idx").on(table.status),
    index("tickets_priority_idx").on(table.priority),
  ],
);

export const ticketComments = pgTable(
  "ticket_comments",
  {
    id: uuid("id").defaultRandom().primaryKey(),

    ticketId: uuid("ticket_id")
      .notNull()
      .references(() => tickets.id, {
        onDelete: "cascade",
      }),

    authorId: uuid("author_id")
      .notNull()
      .references(() => users.id, {
        onDelete: "restrict",
      }),

    content: text("content").notNull(),

    createdAt: timestamp("created_at", {
      withTimezone: true,
    })
      .defaultNow()
      .notNull(),

    updatedAt: timestamp("updated_at", {
      withTimezone: true,
    })
      .defaultNow()
      .$onUpdate(() => new Date())
      .notNull(),
  },
  (table) => [
    index("ticket_comments_ticket_id_idx").on(table.ticketId),
    index("ticket_comments_author_id_idx").on(table.authorId),
  ],
);

export const ticketActivity = pgTable(
  "ticket_activity",
  {
    id: uuid("id").defaultRandom().primaryKey(),

    ticketId: uuid("ticket_id")
      .notNull()
      .references(() => tickets.id, {
        onDelete: "cascade",
      }),

    actorId: uuid("actor_id").references(() => users.id, {
      onDelete: "set null",
    }),

    type: activityTypeEnum("type").notNull(),

    description: text("description").notNull(),

    createdAt: timestamp("created_at", {
      withTimezone: true,
    })
      .defaultNow()
      .notNull(),
  },
  (table) => [
    index("ticket_activity_ticket_id_idx").on(table.ticketId),
    index("ticket_activity_actor_id_idx").on(table.actorId),
  ],
);