/**
 * AdminLayout
 * Shell layout for the private admin area with a fixed left sidebar and scrollable main content.
 * - Sidebar contains Bigscreen logo and a vertical navigation (Home, Questionnaire, Responses).
 * - Main area renders nested routes via React Router's Outlet.
 */

import React from 'react'
import {
  Box,
  CssBaseline,
  Divider,
  List,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Toolbar,
  Typography,
  AppBar,
  IconButton
} from '@mui/material'
import HomeIcon from '@mui/icons-material/Home'
import ListAltIcon from '@mui/icons-material/ListAlt'
import AssignmentIcon from '@mui/icons-material/Assignment'
import MenuIcon from '@mui/icons-material/Menu'
import { NavLink, Outlet, useLocation } from 'react-router-dom'

/**
 * drawerWidth
 * Fixed pixel width for the admin sidebar.
 */
const drawerWidth = 240

/**
 * NavItem
 * Small wrapper to render a navigation link as a MUI ListItemButton with active state.
 * @param {{ to: string, icon: React.ReactNode, label: string }} props - Navigation item props.
 */
function NavItem({ to, icon, label }) {
  const location = useLocation()
  const active = location.pathname === to || location.pathname === `/admin/${to.split('/').pop()}`
  return (
    <ListItemButton
      component={NavLink}
      to={to}
      selected={active}
      sx={{
        '&.Mui-selected': { bgcolor: 'action.selected' },
        '&.Mui-selected:hover': { bgcolor: 'action.selected' }
      }}
    >
      <ListItemIcon>{icon}</ListItemIcon>
      <ListItemText primary={label} />
    </ListItemButton>
  )
}

/**
 * AdminLayout
 * Functional component rendering the admin shell with fixed sidebar and scrollable content.
 * @returns {import('react').ReactElement}
 */
export default function AdminLayout() {
  /**
   * mobileOpen
   * State to toggle sidebar on small screens (future enhancement; static for now).
   */
  const [mobileOpen, setMobileOpen] = React.useState(false)

  /**
   * handleDrawerToggle
   * Toggles the mobile drawer visibility (placeholder; persistent drawer used on desktop).
   */
  const handleDrawerToggle = () => {
    setMobileOpen((prev) => !prev)
  }

  return (
    <Box sx={{ display: 'flex', minHeight: '100vh', bgcolor: 'background.default' }}>
      <CssBaseline />

      {/* Top AppBar */}
      <AppBar
        position="fixed"
        color="inherit"
        elevation={0}
        sx={{
          width: { sm: `calc(100% - ${drawerWidth}px)` },
          ml: { sm: `${drawerWidth}px` },
          borderBottom: 1,
          borderColor: 'divider'
        }}
      >
        <Toolbar>
          <IconButton
            color="inherit"
            aria-label="open drawer"
            edge="start"
            onClick={handleDrawerToggle}
            sx={{ mr: 2, display: { sm: 'none' } }}
          >
            <MenuIcon />
          </IconButton>
          <Typography variant="h6" noWrap component="div" fontWeight={700}>
            Bigscreen Admin
          </Typography>
        </Toolbar>
      </AppBar>

      {/* Fixed sidebar (permanent drawer styling using Box) */}
      <Box
        component="nav"
        sx={{
          width: { sm: drawerWidth },
          flexShrink: { sm: 0 }
        }}
        aria-label="admin navigation"
      >
        <Box
          sx={{
            boxSizing: 'border-box',
            width: drawerWidth,
            position: 'fixed',
            left: 0,
            top: 0,
            bottom: 0,
            borderRight: 1,
            borderColor: 'divider',
            bgcolor: 'background.paper',
            display: 'flex',
            flexDirection: 'column'
          }}
        >
          <Toolbar sx={{ px: 2 }}>
            <Typography variant="h6" fontWeight={800}>
              Bigscreen
            </Typography>
          </Toolbar>
          <Divider />
          <List sx={{ flex: 1, py: 0 }}>
            <NavItem to="/admin/home" icon={<HomeIcon />} label="Home" />
            <NavItem to="/admin/questionnaire" icon={<ListAltIcon />} label="Questionnaire" />
            <NavItem to="/admin/responses" icon={<AssignmentIcon />} label="Responses" />
          </List>
        </Box>
      </Box>

      {/* Main content area (scrollable) */}
      <Box
        component="main"
        sx={{
          flexGrow: 1,
          p: 3,
          width: { sm: `calc(100% - ${drawerWidth}px)` },
          ml: { sm: `${drawerWidth}px` }
        }}
      >
        {/* Spacer to avoid content under AppBar */}
        <Toolbar />
        <Outlet />
      </Box>
    </Box>
  )
}