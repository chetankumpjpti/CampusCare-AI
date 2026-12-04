// Build Tenant Filter
export const buildTenantFilter = (req, filters = {}) => {
  return {
    ...filters,
    collegeId: req.tenantId,
  };
};