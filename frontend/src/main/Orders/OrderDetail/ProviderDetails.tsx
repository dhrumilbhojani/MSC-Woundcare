import { Grid, Typography, Stack } from "@mui/material";
import type { Facility, Provider } from "../../../api/Orders/orderType";
import type { ProviderInfo, UserDetail } from "../types/orderTypes";
import type React from "react";
import { formatPhoneNumber } from "../../../utils/formatters";

interface ProviderDetailsProps {
  userDetails: UserDetail;
  providers: Provider[];
  facilities: Facility[];
  providerInfo: ProviderInfo;
}

const ProviderDetails: React.FC<ProviderDetailsProps> = ({
  userDetails,
  providers,
  facilities,
  providerInfo,
}) => {
  const providerDetails = providers?.find(
    (ins) => ins.unqGUID === providerInfo?.providerId
  );

  const facilityDetails = facilities?.find(
    (ins) => ins.unqGUID === providerInfo?.facilityId
  );

  // -----------------------
  // PRIORITY: providerInfo → providerDetails → ""
  // -----------------------

  const providerName =
    providerInfo?.providerName ||
    providerDetails?.name ||
    "";

  const providerNPI =
    providerInfo?.physicianNPI ||
    providerDetails?.physicianNPI ||
    "";

  const providerEmail =
    providerInfo?.providerEmail ||
    providerDetails?.email ||
    "";

  const facilityName =
    providerInfo?.facilityName ||
    facilityDetails?.name ||
    "";

  const facilityPhone =
    providerInfo?.facilityPhoneNo ||
    facilityDetails?.phoneNumber ||
    "";

  const facilityAddress =
    providerInfo?.address ||
    facilityDetails?.address ||
    "";

  return (
    <Stack overflow="auto" flex="1 1 0">
      <Stack gap={2}>
        <Typography variant="h5" color="primary">
          Provider Details
        </Typography>

        <Grid container spacing={2} alignItems="center">
          <Grid size={{ xs: 12, sm: 6, md: 4 }}>
            <Typography variant="body2" color="secondary.light">
              Provider Name
            </Typography>
            <Typography variant="h6" color="secondary">
              {providerName}
            </Typography>
          </Grid>

          <Grid size={{ xs: 12, sm: 6, md: 4 }}>
            <Typography variant="body2" color="secondary.light">
              NPI
            </Typography>
            <Typography variant="h6" color="secondary">
              {providerNPI}
            </Typography>
          </Grid>

          <Grid size={{ xs: 12, sm: 6, md: 4 }}>
            <Typography variant="body2" color="secondary.light">
              Email
            </Typography>
            <Typography variant="h6" color="secondary">
              {providerEmail}
            </Typography>
          </Grid>
        </Grid>

        <Typography variant="h5" color="primary">
          Facility Details
        </Typography>

        <Grid container spacing={2} alignItems="center">
          <Grid size={{ xs: 12, sm: 6, md: 4 }}>
            <Typography variant="body2" color="secondary.light">
              Facility Name
            </Typography>
            <Typography variant="h6" color="secondary">
              {facilityName}
            </Typography>
          </Grid>

          <Grid size={{ xs: 12, sm: 6, md: 4 }}>
            <Typography variant="body2" color="secondary.light">
              Facility Phone
            </Typography>
            <Typography variant="h6" color="secondary">
              {facilityPhone ? formatPhoneNumber(facilityPhone) : ""}
            </Typography>
          </Grid>

          <Grid size={{ xs: 12, sm: 6, md: 4 }}>
            <Typography variant="body2" color="secondary.light">
              Facility Address
            </Typography>
            <Typography variant="h6" color="secondary">
              {facilityAddress}
            </Typography>
          </Grid>
        </Grid>
      </Stack>
    </Stack>
  );
};

export default ProviderDetails;
