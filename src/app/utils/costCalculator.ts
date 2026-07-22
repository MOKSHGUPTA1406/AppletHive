import { ExecutionBackend, RuntimeType, ResourceRequirements, ItemizedPricing, MonetizationModel } from "../types/applet";

export function calculateExecutionCosts(
    basePriceNum: number,
    backend: ExecutionBackend,
    runtime: RuntimeType,
    resources: ResourceRequirements,
    monetizationModel: MonetizationModel = "pay_per_exec"
): ItemizedPricing {
    // Platform fee = 10% of base price
    const platformFee = Math.round(basePriceNum * 0.1);

    // Compute estimation
    let computeFee = 0;
    let estimatedRuntimeMs = 120;
    let estimatedQueueTimeMs = 0;

    if (backend === "client_wasm") {
        // Client-side WASM runs inside consumer's browser: 0 compute fee!
        computeFee = 0;
        estimatedRuntimeMs = 45;
        estimatedQueueTimeMs = 0;
    } else if (backend === "publisher_infra") {
        // Publisher infrastructure compute is covered by publisher or fixed server fee
        computeFee = Math.round(basePriceNum * 0.05) + 5;
        estimatedRuntimeMs = 180;
        estimatedQueueTimeMs = 15;
    } else if (backend === "external_api") {
        // External REST API gateway
        computeFee = 10;
        estimatedRuntimeMs = 95;
        estimatedQueueTimeMs = 5;
    } else if (backend === "community_compute") {
        // Community Compute Network: fee depends on CPU, RAM, GPU and Timeout
        const cpuFee = (resources.cpuCores || 1) * 8;
        const memFee = Math.round((resources.memoryMb || 128) / 32) * 2;
        let gpuMultiplier = 1;
        if (resources.gpuRequirement === "cuda") gpuMultiplier = 2.5;
        if (resources.gpuRequirement === "rtx") gpuMultiplier = 4;
        if (resources.gpuRequirement === "a100") gpuMultiplier = 10;
        if (resources.gpuRequirement === "h100") gpuMultiplier = 18;

        const timeoutFactor = Math.min((resources.timeoutSeconds || 30) / 10, 5);

        computeFee = Math.round((cpuFee + memFee) * gpuMultiplier * timeoutFactor);
        estimatedRuntimeMs = Math.round(200 * gpuMultiplier);
        estimatedQueueTimeMs = resources.gpuRequirement !== "none" ? 250 : 50;
    }

    // Dynamic Gas estimation
    const gasFee = backend === "client_wasm" ? 5 : 15 + Math.round((resources.cpuCores || 1) * 1.5);

    const totalCost = monetizationModel === "free" ? 0 : (basePriceNum + platformFee + computeFee + gasFee);

    return {
        basePrice: basePriceNum,
        platformFee,
        computeFee,
        gasFee,
        totalCost,
        monetizationModel,
        estimatedRuntimeMs,
        estimatedQueueTimeMs
    };
}
