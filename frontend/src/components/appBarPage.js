// appBarPage.js
import {
    AppBar,
    Box,
    Button,
    CssBaseline,
    Divider,
    Drawer,
    IconButton,
    List,
    ListItemButton,
    ListItemText,
    Toolbar,
    Typography,
    useMediaQuery,
    useTheme,
} from "@mui/material";
import React from "react";
import HomeIcon from '@mui/icons-material/Home';
import MenuIcon from '@mui/icons-material/Menu';

import { useNavigate } from "react-router-dom";

const AppBarPage = ({ children, loggedIn }) => {
    const navigate = useNavigate();
    const theme = useTheme();
    const isMobile = useMediaQuery(theme.breakpoints.down('md'));
    const [mobileMenuOpen, setMobileMenuOpen] = React.useState(false);

    const navigationItems = loggedIn
        ? [
            { label: 'Home', path: '/home' },
            { label: 'Report', path: '/report' },
            { label: 'Customers', path: '/customerCard' },
            { label: 'Add Customer', path: '/addCustomers' },
        ]
        : [
            { label: 'Login', path: '/' },
            { label: 'Register', path: '/register' },
        ];

    const goTo = (path) => {
        setMobileMenuOpen(false);
        navigate(path);
    };

    const handleLogout = () => {
        window.localStorage.removeItem('authToken');
        window.dispatchEvent(new Event('auth:expired'));
        setMobileMenuOpen(false);
        navigate('/');
    };

    return (
        <>
            <Box component="header" className="app-shell-header" sx={{ mb: { xs: 2, md: 3 } }}>
                <CssBaseline />
                <AppBar position="static" component="nav" aria-label="Main navigation">
                    <Toolbar sx={{ gap: 1, minHeight: { xs: 56, sm: 64 } }}>
                        {isMobile && (
                            <IconButton
                                color="inherit"
                                edge="start"
                                aria-label="Open navigation menu"
                                aria-expanded={mobileMenuOpen}
                                aria-controls="mobile-primary-navigation"
                                onClick={() => setMobileMenuOpen(true)}
                                sx={{ mr: 0.5 }}
                            >
                                <MenuIcon />
                            </IconButton>
                        )}
                        <Typography variant="h6" component="div" sx={{ flexGrow: 1, whiteSpace: 'nowrap' }}>
                            {loggedIn && !isMobile && <HomeIcon sx={{ mr: 1, verticalAlign: 'middle' }} />}
                            Coolers
                        </Typography>

                        {!isMobile && navigationItems.map((item) => (
                            <Button key={item.path} color="inherit" onClick={() => goTo(item.path)}>
                                {item.label}
                            </Button>
                        ))}
                        {loggedIn && !isMobile && (
                            <Button color="inherit" onClick={handleLogout}>Logout</Button>
                        )}
                    </Toolbar>
                </AppBar>
            </Box>
            <Drawer
                anchor="left"
                PaperProps={{ id: 'mobile-primary-navigation' }}
                open={mobileMenuOpen}
                onClose={() => setMobileMenuOpen(false)}
                ModalProps={{ keepMounted: true }}
            >
                <Box sx={{ width: 280 }} role="presentation" onKeyDown={(event) => {
                    if (event.key === 'Escape') setMobileMenuOpen(false);
                }}>
                    <Typography variant="h6" sx={{ px: 2, py: 2 }}>Coolers</Typography>
                    <Divider />
                    <List>
                        {navigationItems.map((item) => (
                            <ListItemButton key={item.path} onClick={() => goTo(item.path)}>
                                <ListItemText primary={item.label} />
                            </ListItemButton>
                        ))}
                        {loggedIn && (
                            <ListItemButton onClick={handleLogout}>
                                <ListItemText primary="Logout" />
                            </ListItemButton>
                        )}
                    </List>
                </Box>
            </Drawer>
            {children}
        </>
    )
}
export default AppBarPage;
