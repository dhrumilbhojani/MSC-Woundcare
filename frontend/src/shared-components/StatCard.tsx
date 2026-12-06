import { Box, Typography } from "@mui/material";
import type { ReactNode } from "react";

interface StatCardProps {
  title: string;
  value: number | string;
  icon: ReactNode;
  iconColor?: string;
}

const StatCard = ({ title, value, icon }: StatCardProps) => {
  return (
    <Box
      p={2}
      borderRadius={2}
      boxShadow="0px 3px 15px rgba(29, 78, 216, 0.06)"
      bgcolor="rgba(255, 255, 255, 0.5)"
      display="flex"
      alignItems="center"
      flex={{ sm: "1 1 0" }}
      width={{ xs: "calc(50% - 8px)", sm: "100%" }}
      fontSize={{ xs: 28, sm: 32, md: 36 }}
    >
      <Box flex="1 1 0">
        <Typography
          variant="h6"
          color="secondary.main"
          sx={{ typography: { xs: "subtitle2", md: "h6" } }}
        >
          {title}
        </Typography>
        <Typography
          component="h2"
          variant="h1"
          color="secondary.main"
          sx={{ typography: { xs: "h4", md: "h1" } }}
        >
          {value}
        </Typography>
      </Box>
      {icon}
    </Box>
  );
};

export default StatCard;
