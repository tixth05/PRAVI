import { supabaseService } from './supabase-service';
import {
  Project,
  Asset,
  Dependency,
  Approval,
  Inspection,
  WorkOrder,
  AuditEvent,
  UserRole,
  InfrastructureRequest,
  Tender,
  TenderApplication,
  Notification
} from '@/types';

/**
 * DataStore is the typed database repository facade for the application.
 * All persistence is backed directly by Supabase PostgreSQL.
 * Local in-memory state and JSON file fallbacks have been eliminated.
 */
class DataStore {
  // AUDIT LOG
  public async logAudit(event: Omit<AuditEvent, 'id' | 'timestamp'>): Promise<AuditEvent> {
    return supabaseService.logAudit(event);
  }

  public async getAuditLogs(entityType?: string, entityId?: string): Promise<AuditEvent[]> {
    return supabaseService.getAuditLogs(entityType, entityId);
  }

  // NOTIFICATIONS
  public async getNotifications(userId?: string, role?: UserRole): Promise<Notification[]> {
    return supabaseService.getNotifications(userId, role);
  }

  public async createNotification(data: Omit<Notification, 'id' | 'createdAt' | 'read'>): Promise<Notification> {
    return supabaseService.createNotification(data);
  }

  public async markNotificationRead(id: string): Promise<boolean> {
    return supabaseService.markNotificationRead(id);
  }

  // INFRASTRUCTURE REQUESTS
  public async getRequests(department?: string, status?: string): Promise<InfrastructureRequest[]> {
    return supabaseService.getRequests(department, status);
  }

  public async getRequestById(id: string): Promise<InfrastructureRequest | null> {
    return supabaseService.getRequestById(id);
  }

  public async createRequest(
    data: Omit<InfrastructureRequest, 'id' | 'code' | 'status' | 'submittedAt' | 'createdAt' | 'updatedAt'>,
    actor: { id: string; name: string; role: UserRole }
  ): Promise<InfrastructureRequest> {
    return supabaseService.createRequest(data, actor);
  }

  public async updateRequest(id: string, updates: Partial<InfrastructureRequest>): Promise<InfrastructureRequest | null> {
    return supabaseService.updateRequest(id, updates);
  }

  public async convertRequestToProject(
    requestId: string,
    overrides: { projectName?: string; estimatedBudgetInr?: number; targetCompletionDate?: string },
    actor: { id: string; name: string; role: UserRole }
  ): Promise<{ project: Project; request: InfrastructureRequest } | null> {
    return supabaseService.convertRequestToProject(requestId, overrides, actor);
  }

  // PROJECTS
  public async getProjects(category?: string, status?: string, lifecycleStage?: string): Promise<Project[]> {
    return supabaseService.getProjects(category, status, lifecycleStage);
  }

  public async getProjectById(id: string): Promise<Project | null> {
    return supabaseService.getProjectById(id);
  }

  public async createProject(data: any, actor: { id: string; name: string; role: UserRole }): Promise<Project> {
    return supabaseService.createProject(data, actor);
  }

  public async updateProject(id: string, updates: Partial<Project>, actor?: { id: string; name: string; role: UserRole }): Promise<Project | null> {
    return supabaseService.updateProject(id, updates, actor);
  }

  // DEPENDENCIES
  public async getDependencies(projectId?: string): Promise<Dependency[]> {
    return supabaseService.getDependencies(projectId);
  }

  public async getDependencyById(id: string): Promise<Dependency | null> {
    return supabaseService.getDependencyById(id);
  }

  public async updateDependency(id: string, updates: Partial<Dependency>, actor?: { id: string; name: string; role: UserRole }): Promise<Dependency | null> {
    return supabaseService.updateDependency(id, updates, actor);
  }

  // APPROVALS
  public async getApprovals(projectId?: string, department?: string, status?: string): Promise<Approval[]> {
    return supabaseService.getApprovals(projectId, department, status);
  }

  public async getApprovalById(id: string): Promise<Approval | null> {
    return supabaseService.getApprovalById(id);
  }

  public async decideApproval(
    id: string,
    decision: 'APPROVED' | 'REJECTED' | 'CONDITIONALLY_APPROVED',
    notes: string,
    actor: { id: string; name: string; role: UserRole }
  ): Promise<Approval | null> {
    return supabaseService.decideApproval(id, decision, notes, actor);
  }

  // TENDERS
  public async getTenders(department?: string, status?: string): Promise<Tender[]> {
    return supabaseService.getTenders(department, status);
  }

  public async getTenderById(id: string): Promise<Tender | null> {
    return supabaseService.getTenderById(id);
  }

  public async applyToTender(
    tenderId: string,
    applicationData: Omit<TenderApplication, 'id' | 'tenderId' | 'submittedAt' | 'status'>,
    actor: { id: string; name: string; role: UserRole }
  ): Promise<TenderApplication> {
    return supabaseService.applyToTender(tenderId, applicationData, actor);
  }

  public async awardTender(
    tenderId: string,
    applicationId: string,
    actor: { id: string; name: string; role: UserRole }
  ): Promise<boolean> {
    return supabaseService.awardTender(tenderId, applicationId, actor);
  }

  // ASSETS
  public async getAssets(department?: string, condition?: string, risk?: string): Promise<Asset[]> {
    return supabaseService.getAssets(department, condition, risk);
  }

  public async getAssetById(id: string): Promise<Asset | null> {
    return supabaseService.getAssetById(id);
  }

  public async createAsset(asset: any, actor?: { id: string; name: string; role: UserRole }): Promise<Asset> {
    return supabaseService.createAsset(asset, actor);
  }

  public async updateAsset(id: string, updates: Partial<Asset>, actor?: { id: string; name: string; role: UserRole }): Promise<Asset | null> {
    return supabaseService.updateAsset(id, updates, actor);
  }

  // INSPECTIONS
  public async getInspections(assetId?: string): Promise<Inspection[]> {
    return supabaseService.getInspections(assetId);
  }

  public async getInspectionById(id: string): Promise<Inspection | null> {
    return supabaseService.getInspectionById(id);
  }

  public async submitInspection(
    inspectionId: string,
    data: any,
    actor: { id: string; name: string; role: UserRole }
  ): Promise<{ inspection: Inspection; asset: Asset | null }> {
    return supabaseService.submitInspection(inspectionId, data, actor);
  }

  // WORK ORDERS
  public async getWorkOrders(assetId?: string, status?: string): Promise<WorkOrder[]> {
    return supabaseService.getWorkOrders(assetId, status);
  }

  public async getWorkOrderById(id: string): Promise<WorkOrder | null> {
    return supabaseService.getWorkOrderById(id);
  }

  public async createWorkOrder(data: any, actor: { id: string; name: string; role: UserRole }): Promise<WorkOrder> {
    return supabaseService.createWorkOrder(data, actor);
  }

  public async completeWorkOrder(
    id: string,
    data: { actualCostInr?: number; contractorNotes?: string; afterPhotos?: any[] },
    actor: { id: string; name: string; role: UserRole }
  ): Promise<WorkOrder | null> {
    return supabaseService.completeWorkOrder(id, data, actor);
  }

  public async verifyWorkOrder(
    id: string,
    data: { verificationNotes?: string },
    actor: { id: string; name: string; role: UserRole }
  ): Promise<WorkOrder | null> {
    return supabaseService.verifyWorkOrder(id, data, actor);
  }

  // SUMMARY & KPIS
  public async getSummaryStats() {
    return supabaseService.getSummaryStats();
  }

  // DEMO RESET
  public async resetToDemo(): Promise<void> {
    return supabaseService.resetToDemo();
  }
}

export const dataStore = new DataStore();
