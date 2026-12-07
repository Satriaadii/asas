"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.isForeignKeyConstraintError = isForeignKeyConstraintError;
function isForeignKeyConstraintError(error) {
    if (typeof error !== "object" || error === null || !("code" in error)) {
        return false;
    }
    return error.code === "ER_ROW_IS_REFERENCED_2" ||
        error.code === "ER_ROW_IS_REFERENCED";
}
