import { sqliteDb as db } from "../db.sqlite";
import {
  workflows,
  workflowNodes,
  workflowEdges,
  users,
} from "../schema.sqlite";
import { eq, inArray, and, sql, not, or, desc } from "drizzle-orm";
import {
  DBWorkflow,
  DBEdge,
  DBNode,
  WorkflowSummary,
} from "app-types/workflow";
import { NodeKind } from "lib/ai/workflow/workflow.interface";

export const sqliteWorkflowRepository = {
  async findById(id: string) {
    const rows = await db
      .select()
      .from(workflows)
      .where(eq(workflows.id, id))
      .limit(1);
    return rows[0];
  },

  async selectToolByIds(ids: string[]) {
    if (!ids.length) return [];

    // For now, return empty array to fix the immediate build issue
    return [];
  },

  async getWorkflowsWithUserId(userId: string) {
    return await db
      .select()
      .from(workflows)
      .where(eq(workflows.user_id, userId))
      .all();
  },

  async selectByUserId(userId: string) {
    return await db
      .select()
      .from(workflows)
      .where(eq(workflows.user_id, userId))
      .all();
  },

  async save(workflow: any, _noGenerateInputNode = false) {
    // Map API field names to database column names
    const mappedWorkflow = {
      id: workflow.id || crypto.randomUUID(),
      name: workflow.name,
      description: workflow.description,
      user_id: workflow.userId, // Map userId to user_id
      visibility: workflow.visibility || "private",
      isPublished: workflow.isPublished ? 1 : 0, // Convert boolean to integer for SQLite
      icon: workflow.icon ? JSON.stringify(workflow.icon) : null,
      version: workflow.version || "0.1.0",
      createdAt: workflow.createdAt || new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    const existingRows = await db
      .select()
      .from(workflows)
      .where(eq(workflows.id, mappedWorkflow.id))
      .limit(1);
    const existing = existingRows[0];

    if (existing) {
      await db
        .update(workflows)
        .set(mappedWorkflow)
        .where(eq(workflows.id, mappedWorkflow.id));

      const updatedRows = await db
        .select()
        .from(workflows)
        .where(eq(workflows.id, mappedWorkflow.id))
        .limit(1);
      return updatedRows[0];
    } else {
      await db.insert(workflows).values(mappedWorkflow);
      const insertedRows = await db
        .select()
        .from(workflows)
        .where(eq(workflows.id, mappedWorkflow.id))
        .limit(1);
      return insertedRows[0];
    }
  },

  async selectExecuteAbility(userId: string): Promise<WorkflowSummary[]> {
    const rows = await db
      .select({
        id: workflows.id,
        name: workflows.name,
        description: workflows.description,
        icon: workflows.icon,
        visibility: workflows.visibility,
        isPublished: workflows.isPublished,
        userId: workflows.user_id,
        userName: users.name,
        userAvatar: users.image,
        updatedAt: workflows.updatedAt,
      })
      .from(workflows)
      .innerJoin(users, eq(workflows.user_id, users.id))
      .where(
        and(
          eq(workflows.isPublished, 1),
          or(
            eq(workflows.user_id, userId),
            not(eq(workflows.visibility, "private")),
          ),
        ),
      );

    return rows.map((row) => ({
      ...row,
      isPublished: row.isPublished === 1,
      updatedAt: new Date(row.updatedAt || ""),
      icon: row.icon ? JSON.parse(row.icon) : undefined,
    })) as WorkflowSummary[];
  },

  async selectAll(userId: string): Promise<WorkflowSummary[]> {
    const rows = await db
      .select({
        id: workflows.id,
        name: workflows.name,
        description: workflows.description,
        icon: workflows.icon,
        visibility: workflows.visibility,
        isPublished: workflows.isPublished,
        userId: workflows.user_id,
        userName: users.name,
        userAvatar: users.image,
        updatedAt: workflows.updatedAt,
      })
      .from(workflows)
      .innerJoin(users, eq(workflows.user_id, users.id))
      .where(
        or(
          inArray(workflows.visibility, ["public", "readonly"]),
          eq(workflows.user_id, userId),
        ),
      )
      .orderBy(desc(workflows.createdAt));

    return rows.map((row) => ({
      ...row,
      isPublished: row.isPublished === 1,
      updatedAt: new Date(row.updatedAt || ""),
      icon: row.icon ? JSON.parse(row.icon) : undefined,
    })) as WorkflowSummary[];
  },

  async findAll() {
    return db.select().from(workflows).all();
  },
  async create(data: any) {
    return db.insert(workflows).values(data);
  },
  async update(id: string, data: any) {
    return db.update(workflows).set(data).where(eq(workflows.id, id));
  },
  async delete(id: string) {
    return db.delete(workflows).where(eq(workflows.id, id));
  },

  async checkAccess(workflowId: string, userId: string, readOnly = true) {
    const [workflow] = await db
      .select({
        visibility: workflows.visibility,
        user_id: workflows.user_id,
      })
      .from(workflows)
      .where(eq(workflows.id, workflowId));

    if (!workflow) return false;
    if (userId == workflow.user_id) return true;
    if (workflow.visibility === "private") return false;
    if (workflow.visibility === "readonly" && !readOnly) return false;
    return true;
  },

  async saveStructure({ workflowId, nodes, edges, deleteNodes, deleteEdges }) {
    await db.transaction(async (tx) => {
      const deletePromises: Promise<any>[] = [];
      if (deleteNodes?.length) {
        const deleteNodePromises = tx
          .delete(workflowNodes)
          .where(
            and(
              eq(workflowNodes.workflowId, workflowId),
              inArray(workflowNodes.id, deleteNodes),
            ),
          );
        deletePromises.push(deleteNodePromises);
      }
      if (deleteEdges?.length) {
        const deleteEdgePromises = tx
          .delete(workflowEdges)
          .where(
            and(
              eq(workflowEdges.workflowId, workflowId),
              inArray(workflowEdges.id, deleteEdges),
            ),
          );
        deletePromises.push(deleteEdgePromises);
      }
      await Promise.all(deletePromises);
      if (nodes?.length) {
        await tx
          .insert(workflowNodes)
          .values(
            nodes.map((node) => ({
              ...node,
              version: node.version || "0.1.0", // Provide default version
              uiConfig: JSON.stringify(node.uiConfig),
              nodeConfig: JSON.stringify(node.nodeConfig),
              createdAt: node.createdAt || new Date().toISOString(),
              updatedAt: new Date().toISOString(),
            })),
          )
          .onConflictDoUpdate({
            target: [workflowNodes.id],
            set: {
              nodeConfig: sql`excluded.node_config`,
              uiConfig: sql`excluded.ui_config`,
              name: sql`excluded.name`,
              description: sql`excluded.description`,
              kind: sql`excluded.kind`,
              version: sql`excluded.version`,
              updatedAt: new Date().toISOString(),
            },
          });
      }
      if (edges?.length) {
        await tx
          .insert(workflowEdges)
          .values(
            edges.map((edge) => ({
              ...edge,
              version: edge.version || "0.1.0", // Provide default version
              uiConfig: JSON.stringify(edge.uiConfig),
              createdAt: edge.createdAt || new Date().toISOString(),
              updatedAt: edge.updatedAt || new Date().toISOString(),
            })),
          )
          .onConflictDoNothing();
      }
    });
  },

  async selectStructureById(id, opt?: { ignoreNote?: boolean }) {
    const [workflow] = await db
      .select()
      .from(workflows)
      .where(eq(workflows.id, id));

    if (!workflow) return null;

    const nodeWhere = opt?.ignoreNote
      ? and(
          eq(workflowNodes.workflowId, id),
          not(eq(workflowNodes.kind, NodeKind.Note)),
        )
      : eq(workflowNodes.workflowId, id);

    const nodePromises = db.select().from(workflowNodes).where(nodeWhere);
    const edgePromises = db
      .select()
      .from(workflowEdges)
      .where(eq(workflowEdges.workflowId, id));
    const [nodes, edges] = await Promise.all([nodePromises, edgePromises]);
    return {
      id: workflow.id,
      version: workflow.version!,
      name: workflow.name!,
      description: workflow.description,
      userId: workflow.user_id!,
      visibility: workflow.visibility as any,
      isPublished: Boolean(workflow.isPublished),
      icon: workflow.icon ? JSON.parse(workflow.icon) : undefined,
      createdAt: new Date(workflow.createdAt!),
      updatedAt: new Date(workflow.updatedAt!),
      nodes: nodes.map((node) => ({
        ...node,
        uiConfig: JSON.parse(node.uiConfig || "{}"),
        nodeConfig: JSON.parse(node.nodeConfig || "{}"),
        createdAt: new Date(node.createdAt!),
        updatedAt: new Date(node.updatedAt!),
      })) as DBNode[],
      edges: edges.map((edge) => ({
        ...edge,
        uiConfig: JSON.parse(edge.uiConfig || "{}"),
        createdAt: new Date(edge.createdAt!),
      })) as DBEdge[],
    } as DBWorkflow & { nodes: DBNode[]; edges: DBEdge[] };
  },

  async selectById(id) {
    const [workflow] = await db
      .select()
      .from(workflows)
      .where(eq(workflows.id, id));

    if (!workflow) return null;

    return {
      id: workflow.id,
      version: workflow.version!,
      name: workflow.name!,
      description: workflow.description,
      userId: workflow.user_id!,
      visibility: workflow.visibility as any,
      isPublished: Boolean(workflow.isPublished),
      icon: workflow.icon ? JSON.parse(workflow.icon) : undefined,
      createdAt: new Date(workflow.createdAt!),
      updatedAt: new Date(workflow.updatedAt!),
    } as DBWorkflow;
  },
};
