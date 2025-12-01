// File: src/components/Layout.jsx
import React from "react";
import { useNavigate } from "react-router-dom";
import {
  Box,
  Drawer,
  List,
  ListItem,
  ListItemIcon,
  ListItemText,
  Avatar,
  Typography,
  Button,
  Divider,
} from "@mui/material";
import { Dashboard, Description, Settings, Logout } from "@mui/icons-material";

const drawerWidth = 240;

export default function Layout({ children, onLogout }) {
  const navigate = useNavigate();

  return (
    <Box sx={{ display: "flex" }}>
      {/* Sidebar */}
      <Drawer
        variant="permanent"
        sx={{
          width: drawerWidth,
          flexShrink: 0,
          [`& .MuiDrawer-paper`]: {
            width: drawerWidth,
            boxSizing: "border-box",
            backgroundColor: "#1e293b",
            color: "white",
          },
        }}
      >
        <Box sx={{ p: 3, display: "flex", flexDirection: "column", alignItems: "center" }}>
          <Typography variant="h5" fontWeight="bold" color="white">
            JavaApp
          </Typography>
        </Box>
        <Divider sx={{ bgcolor: "gray" }} />
        <List>
          <ListItem button onClick={() => navigate("/")}>
            <ListItemIcon><Dashboard sx={{ color: "white" }} /></ListItemIcon>
            <ListItemText primary="Dashboard" />
          </ListItem>
          <ListItem button onClick={() => navigate("/Extractor")}>
            <ListItemIcon><Description sx={{ color: "white" }} /></ListItemIcon>
            <ListItemText primary="Extractor" />
          </ListItem>
          <ListItem button onClick={() => navigate("/settings")}>
            <ListItemIcon><Settings sx={{ color: "white" }} /></ListItemIcon>
            <ListItemText primary="Settings" />
          </ListItem>
        </List>
      </Drawer>

      {/* Main Content */}
      <Box sx={{ flexGrow: 1, bgcolor: "#f9fafb", minHeight: "100vh" }}>
        {/* Topbar */}
        <Box
          sx={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            p: 2,
            bgcolor: "white",
            boxShadow: 1,
          }}
        >
          <Typography variant="h6" fontWeight="bold">
            Dashboard
          </Typography>
          <Box sx={{ display: "flex", alignItems: "center", gap: 2 }}>
            <Avatar alt="Profile" src="https://i.pravatar.cc/40" />
            <Button
              variant="outlined"
              color="error"
              startIcon={<Logout />}
              onClick={onLogout}
            >
              Logout
            </Button>
          </Box>
        </Box>

        {/* Page Content */}
        <Box sx={{ p: 3 }}>{children}</Box>
      </Box>
    </Box>
  );
}
