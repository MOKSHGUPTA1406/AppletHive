type LogLevel = "DEBUG" | "INFO" | "WARN" | "ERROR";

interface LogEntry {
    timestamp: string;
    level: LogLevel;
    module: string;
    message: string;
    details?: any;
}

class ProductionLogger {
    private isProd = import.meta.env.PROD;

    private log(level: LogLevel, module: string, message: string, details?: any) {
        const entry: LogEntry = {
            timestamp: new Date().toISOString(),
            level,
            module,
            message,
            details
        };

        if (level === "ERROR") {
            console.error(`[${entry.timestamp}] [${level}] [${module}]: ${message}`, details || "");
        } else if (level === "WARN") {
            console.warn(`[${entry.timestamp}] [${level}] [${module}]: ${message}`, details || "");
        } else if (!this.isProd || level === "INFO") {
            console.log(`[${entry.timestamp}] [${level}] [${module}]: ${message}`, details || "");
        }
    }

    info(module: string, message: string, details?: any) {
        this.log("INFO", module, message, details);
    }

    warn(module: string, message: string, details?: any) {
        this.log("WARN", module, message, details);
    }

    error(module: string, message: string, details?: any) {
        this.log("ERROR", module, message, details);
    }

    debug(module: string, message: string, details?: any) {
        this.log("DEBUG", module, message, details);
    }
}

export const logger = new ProductionLogger();
