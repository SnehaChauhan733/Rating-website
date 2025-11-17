import {
  Avatar,
  Box,
  Button,
  Flex,
  HStack,
  IconButton,
  Text,
  useColorModeValue,
} from '@chakra-ui/react';
import { FiLogOut, FiUser } from 'react-icons/fi';
import { useAuth } from '../../state/AuthContext';
import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';

interface NavItem {
  label: string;
  to: string;
  roles?: string[];
}

const navItems: NavItem[] = [
  { label: 'Stores', to: '/stores', roles: ['normal', 'admin'] },
  { label: 'Admin', to: '/admin', roles: ['admin'] },
  { label: 'Owner', to: '/owner', roles: ['store_owner'] },
];

export const AppLayout = ({ children }: { children: ReactNode }) => {
  const { user, logout } = useAuth();
  const bg = useColorModeValue('white', 'gray.900');

  return (
    <Flex minH="100vh" direction="column" bg="gray.50">
      <Flex
        as="header"
        bg={bg}
        borderBottomWidth="1px"
        align="center"
        justify="space-between"
        px={6}
        py={4}
        gap={4}
      >
        <Text fontWeight="bold">Store Ratings</Text>
        <HStack spacing={4}>
          {navItems
            .filter((item) => !item.roles || item.roles.includes(user?.role ?? ''))
            .map((item) => (
              <Button key={item.label} as={Link} to={item.to} variant="ghost">
                {item.label}
              </Button>
            ))}
        </HStack>
        <HStack spacing={3}>
          <HStack spacing={2}>
            <Avatar size="sm" icon={<FiUser />} />
            <Box textAlign="left">
              <Text fontSize="sm" fontWeight="semibold">
                {user?.name}
              </Text>
              <Text fontSize="xs" color="gray.500">
                {user?.role}
              </Text>
            </Box>
          </HStack>
          <IconButton
            aria-label="Logout"
            icon={<FiLogOut />}
            variant="ghost"
            onClick={logout}
          />
        </HStack>
      </Flex>
      <Box flex="1" p={6}>
        {children}
      </Box>
    </Flex>
  );
};

