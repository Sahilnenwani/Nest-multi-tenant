import { SetMetadata } from "@nestjs/common";

const AllowUnauthorizedRequest = () => SetMetadata('allowUnauthorizedRequest', true);

export default AllowUnauthorizedRequest;