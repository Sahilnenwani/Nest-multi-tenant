import { SetMetadata } from "@nestjs/common";

const AllowTenantRequest = () => SetMetadata("allowTenantRequest", true);

export default AllowTenantRequest;
