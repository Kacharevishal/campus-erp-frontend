import { Fragment, useState } from 'react'
import NotificationsNoneIcon from '@mui/icons-material/NotificationsNone'
import {
  AppBar,
  Avatar,
  Box,
  Breadcrumbs,
  Divider,
  Drawer,
  IconButton,
  Link,
  List,
  ListItemButton,
  ListItemText,
  ListSubheader,
  Menu,
  MenuItem,
  Toolbar,
  Typography,
} from '@mui/material'
import { Link as RouterLink, Outlet, useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '../auth/AuthContext'
import { getAppBarTitle } from './appBarTitle'
import { itemVisible, visibleNavSections, type NavItem } from './navAccess'

const DRAWER_WIDTH = 240

export default function AppShell() {
  const location = useLocation()
  const navigate = useNavigate()
  const { user, hasRole, hasPermission, logout } = useAuth()
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null)
  const [noteAnchor, setNoteAnchor] = useState<null | HTMLElement>(null)
  const access = { user, hasRole, hasPermission }
  const navSections = visibleNavSections(access)
  const isNavSelected = (item: NavItem) => location.pathname === item.path
  const initials = (user?.email ?? 'CE').slice(0, 2).toUpperCase()

  return (
    <Box sx={{ display: 'flex', minHeight: '100vh' }}>
      <Drawer
        variant="permanent"
        sx={{
          width: DRAWER_WIDTH,
          flexShrink: 0,
          '& .MuiDrawer-paper': { width: DRAWER_WIDTH, boxSizing: 'border-box' },
        }}
      >
        <Box sx={{ px: 2, py: 1.5 }}>
          <Typography variant="subtitle1" sx={{ fontWeight: 700, fontSize: 14 }}>
            Campus ERP
          </Typography>
        </Box>
        <Divider />
        <Box component="nav" aria-label="Main navigation">
          <List dense sx={{ py: 0.5 }}>
            {navSections.map((section, index) => (
              <Fragment key={section.id}>
                <ListSubheader
                  disableSticky
                  sx={{
                    px: 2,
                    py: 0.75,
                    mt: index > 0 ? 0.5 : 0,
                    lineHeight: 1.25,
                    fontSize: 11,
                    fontWeight: 700,
                    letterSpacing: '0.06em',
                    textTransform: 'uppercase',
                    color: 'text.secondary',
                    bgcolor: 'transparent',
                  }}
                >
                  {section.label}
                </ListSubheader>
                {section.items.filter((item) => itemVisible(item, access)).map((item) => (
                  <ListItemButton key={item.path} selected={isNavSelected(item)} onClick={() => navigate(item.path)}>
                    <ListItemText primary={item.label} slotProps={{ primary: { variant: 'body2' } }} />
                  </ListItemButton>
                ))}
              </Fragment>
            ))}
          </List>
        </Box>
      </Drawer>
      <Box component="main" sx={{ flexGrow: 1, display: 'flex', flexDirection: 'column', minHeight: '100vh' }}>
        <AppBar position="static" color="default" elevation={0} sx={{ borderBottom: 1, borderColor: 'divider' }}>
          <Toolbar disableGutters sx={{ px: 2, minHeight: 48, gap: 1 }}>
            <Typography component="h1" variant="subtitle1" sx={{ fontWeight: 700 }}>
              {getAppBarTitle(location.pathname)}
            </Typography>
            <Box sx={{ flexGrow: 1 }} />
            <IconButton size="small" aria-label="Notifications" onClick={(event) => setNoteAnchor(event.currentTarget)}>
              <NotificationsNoneIcon fontSize="small" />
            </IconButton>
            <Menu anchorEl={noteAnchor} open={Boolean(noteAnchor)} onClose={() => setNoteAnchor(null)}>
              <MenuItem disabled>No notifications</MenuItem>
            </Menu>
            <IconButton onClick={(event) => setAnchorEl(event.currentTarget)} size="small" aria-label="Account menu">
              <Avatar sx={{ width: 32, height: 32, bgcolor: 'primary.main' }}>{initials}</Avatar>
            </IconButton>
            <Menu anchorEl={anchorEl} open={Boolean(anchorEl)} onClose={() => setAnchorEl(null)}>
              <MenuItem
                onClick={() => {
                  setAnchorEl(null)
                  logout()
                  navigate('/login')
                }}
              >
                Logout
              </MenuItem>
            </Menu>
          </Toolbar>
        </AppBar>
        <Breadcrumbs aria-label="Breadcrumb" sx={{ px: 2, py: 1 }}>
          <Link component={RouterLink} underline="hover" color="inherit" to="/">
            Home
          </Link>
          {location.pathname !== '/' && (
            <Typography color="text.primary">{getAppBarTitle(location.pathname)}</Typography>
          )}
        </Breadcrumbs>
        <Box sx={{ flex: 1, p: 2, overflow: 'auto' }}>
          <Outlet />
        </Box>
      </Box>
    </Box>
  )
}
