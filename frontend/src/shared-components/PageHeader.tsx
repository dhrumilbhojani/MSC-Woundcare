import {
  Stack,
  Typography,
  IconButton,
  Chip,
  useMediaQuery,
} from "@mui/material";
import { IconArrowNarrowLeft, IconMenu3 } from "@tabler/icons-react";
import { useNavigate } from "react-router-dom";
import { useDispatch } from "react-redux";
import getTheme from "../theme-layout/theme";
import type { JSX } from "react";
import {  setIsDrawerOpen } from "../redux/slice/UserSlice";

interface PageHeaderProps {
  title: string;
  subtitle?: React.ReactNode;
  showBack?: boolean;
  showMenu?: boolean;
  backPath?: string;
  chips?: ChipItem[];
  rightSection?: React.ReactNode;
}

type ChipItem = {
  label: string;
  color?: "primary" | "secondary" | "success" | "warning" | "error" | "info";
  variant?: "filled" | "outlined" | "lightfilled";
  icon?: JSX.Element;
};

const PageHeader = ({
  title,
  subtitle,
  showBack = true,
  showMenu = false,
  backPath,
  chips = [],
  rightSection,
}: PageHeaderProps) => {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const theme = getTheme("light");
  const isMobile = useMediaQuery(theme.breakpoints.down("md"));

  const handleMenuClick = () => {
    dispatch(setIsDrawerOpen(true));
  };

  return (
    <Stack direction="row" alignItems="center" gap={{ xs: 1, sm: 2 }}>
      {showBack && (
        <IconButton
          onClick={() => (backPath ? navigate(backPath) : navigate(-1))}
          sx={{ px: 0 }}
        >
          <IconArrowNarrowLeft
            stroke={1}
            color="var(--primary-main)"
            size={32}
          />
        </IconButton>
      )}

      {showMenu && isMobile && (
        <IconButton onClick={handleMenuClick} sx={{ px: 0 }}>
          <IconMenu3 stroke={1} color="var(--primary-main)" size={32} />
        </IconButton>
      )}

      <Stack flex="1">
        <Stack
          direction="row"
          gap={{ xs: 0.5, sm: 1 }}
          alignItems="center"
          flexWrap="wrap"
        >
          <Typography
            variant="h1"
            color="secondary"
            width={{ xs: "100%", sm: "auto" }}
            sx={{ typography: { xs: "h6", sm: "h4" } }}
          >
            {title}
          </Typography>

          {chips.map((chip, idx) => (
            <Chip
              key={idx}
              className="MuiChip-lightFilled"
              color={chip.color || "primary"}
              icon={chip.icon || undefined}
              label={chip.label}
              sx={{ p: 0.5 }}
              slotProps={{
                label: {
                  sx: {
                    paddingX: 0.5,
                  },
                },
              }}
            />
          ))}
        </Stack>

        {subtitle && (
          <Typography
            component="span"
            variant="body1"
            color="secondary.light"
            sx={{ typography: { xs: "body2", sm: "body1" } }}
          >
            {subtitle}
          </Typography>
        )}
      </Stack>

      {rightSection && <>{rightSection}</>}
    </Stack>
  );
};

export default PageHeader;
