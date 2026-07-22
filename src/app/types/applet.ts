export type ExecutionBackend = "publisher_infra" | "community_compute" | "external_api" | "client_wasm";
export type RuntimeType = "wasm" | "docker" | "python" | "nodejs" | "rust" | "go" | "custom";
export type DatasetSourceType = "upload" | "huggingface" | "s3" | "ipfs" | "sql" | "demo";
export type MonetizationModel = "free" | "pay_per_exec" | "subscription" | "one_time" | "enterprise";
export type ExecutionMode = "sync" | "async" | "streaming";
export type VisibilityLevel = "public" | "private" | "org_only" | "invite_only";
export type AppletState = "draft" | "submitted" | "scanning" | "approved" | "published" | "flagged" | "rejected" | "deprecated" | "archived";

export interface InputSchemaItem {
    name: string;
    label: string;
    type: "text" | "number" | "file" | "image" | "select" | "boolean" | "code" | "json" | "slider" | "secret" | "dataset_selector" | "solidity_selector" | "multifeed_selector";
    required: boolean;
    defaultValue?: any;
    placeholder?: string;
    options?: string[];
    description?: string;
    helpText?: string;
    exampleValue?: any;
    min?: number;
    max?: number;
    regex?: string;
    acceptedFileTypes?: string[];
    // Conditional logic rules for reactive engine
    dependsOn?: {
        field: string;
        value: any;
    };
}

export interface OutputSchemaItem {
    name: string;
    label: string;
    type: "image" | "json" | "file" | "logs" | "metrics" | "text";
    description?: string;
    exampleValue?: any;
    mimeType?: string;
    previewSupported?: boolean;
    downloadable?: boolean;
}

export interface ResourceRequirements {
    cpuCores: number;
    memoryMb: number;
    gpuRequirement: "none" | "cuda" | "rtx" | "a100" | "h100";
    storageMb: number;
    timeoutSeconds: number;
    preferredRegion?: string;
}

export interface PublisherInfraConfig {
    endpointUrl: string;
    healthCheckUrl: string;
    authType: "none" | "api_key" | "jwt" | "oauth";
    webhookUrl?: string;
    retryPolicy: string;
}

export interface ExternalApiConfig {
    baseUrl: string;
    authType: "none" | "api_key" | "jwt" | "oauth";
    customHeaders?: Record<string, string>;
    rateLimitPerSec?: number;
    exampleRequest?: string;
}

export interface ClientWasmConfig {
    wasmModuleUrl: string;
    exportFunction: string;
    memoryLimitMb: number;
    browserPermissions: string[];
}

export interface PermissionsMetadata {
    internet: boolean;
    filesystem: boolean;
    gpu: boolean;
    storage: boolean;
    environmentVariables: boolean;
    publisherSecrets: boolean;
    apiKeys: boolean;
    databaseCredentials: boolean;
}

export interface ItemizedPricing {
    basePrice: number; // Publisher price in WEI
    platformFee: number; // 10%
    computeFee: number; // Dynamic based on CPU, RAM, GPU, Timeout & Backend (0 for client_wasm)
    gasFee: number; // Estimated gas in WEI
    totalCost: number; // Total paid by consumer in WEI
    monetizationModel: MonetizationModel;
    estimatedRuntimeMs: number;
    estimatedQueueTimeMs: number;
}

export interface AppletHealth {
    availability: number; // percentage e.g. 99.98
    successRate: number; // percentage e.g. 99.4
    avgLatencyMs: number; // milliseconds e.g. 118
    lastIncident: string;
    lastUpdated: string;
}

export interface SecurityScanResult {
    status: "passed" | "warning" | "failed";
    score: number;
    containerScan: string;
    cveVulnerabilities: number;
    secretDetection: string;
    malwareCheck: string;
    permissionAudit: string;
    timestamp: string;
}

export interface AppletVersion {
    version: string;
    releaseNotes: string;
    publishedAt: string;
    manifest: any;
    isCurrent: boolean;
    status: AppletState;
}

export interface ReviewItem {
    id: string;
    author: string;
    rating: number;
    comment: string;
    version: string;
    date: string;
    helpfulVotes: number;
}

export interface AppletManifest {
    manifestVersion: "2.0";
    id: string;
    name: string;
    publisher: string;
    publisherId: string;
    isVerifiedPublisher: boolean;
    publisherAvatar?: string;
    icon: string;
    bannerImage?: string;
    shortSummary: string;
    description: string;
    fullDocsMarkdown?: string;
    category: string;
    tags: string[];
    version: string;
    versions: AppletVersion[];
    state: AppletState;
    visibility: VisibilityLevel;
    
    // Separated Runtime and Execution Backend
    runtime: RuntimeType;
    runtimeDetails?: {
        dockerImage?: string;
        dockerTag?: string;
        dockerEntrypoint?: string;
        pythonVersion?: string;
        pythonEntryScript?: string;
        pythonRequirements?: string;
        nodeVersion?: string;
        nodeEntryFile?: string;
        wasmModuleUrl?: string;
        wasmExportFunction?: string;
        framework?: "PyTorch" | "TensorFlow" | "JAX" | "ONNX" | "None";
        provingSystem?: "Groth16" | "PLONK" | "Halo2" | "STARK" | "None";
    };
    executionBackend: ExecutionBackend;
    publisherInfraConfig?: PublisherInfraConfig;
    externalApiConfig?: ExternalApiConfig;
    clientWasmConfig?: ClientWasmConfig;
    
    resourceRequirements: ResourceRequirements;
    permissions: PermissionsMetadata;
    inputs: InputSchemaItem[];
    outputs: OutputSchemaItem[];
    pricing: ItemizedPricing;
    health: AppletHealth;
    securityScan: SecurityScanResult;
    dependencies?: string[];
    executionCount: number;
    rating: number;
    reviewCount: number;
    reviews?: ReviewItem[];
    createdAt: string;
    wasmPath?: string;
}

export type JobPhase =
    | "escrow_created"
    | "tx_confirmed"
    | "job_created"
    | "backend_selected"
    | "node_assigned"
    | "runtime_started"
    | "executing"
    | "uploading_results"
    | "verification"
    | "revenue_distributed"
    | "completed"
    | "failed";

export interface BlockchainDetails {
    txHash: string;
    escrowContract: string;
    blockNumber: number;
    gasUsed: number;
    proofHash: string;
    paymentVerified: boolean;
    executionVerified: boolean;
}

export interface JobExecution {
    id: string;
    appletId: string;
    appletName: string;
    publisher: string;
    version: string;
    consumerId: string;
    executionMode: ExecutionMode;
    phase: JobPhase;
    progress: number;
    executionTimeMs: number;
    pricing: ItemizedPricing;
    logs: string[];
    outputData: any;
    webhookUrl?: string;
    blockchain: BlockchainDetails;
    createdAt: string;
    completedAt?: string;
}

export interface ApiKeyItem {
    id: string;
    name: string;
    key: string;
    type: "consumer" | "publisher" | "organization";
    scopes: string[];
    createdAt: string;
    lastUsed: string;
    status: "active" | "revoked";
}

export interface SecretItem {
    id: string;
    name: string;
    description: string;
    maskedValue: string;
    environment: "production" | "staging" | "development";
    usedByApplets: string[];
    updatedAt: string;
}

export interface AuditLogItem {
    id: string;
    event: string;
    actor: string;
    target: string;
    timestamp: string;
    details: string;
}
