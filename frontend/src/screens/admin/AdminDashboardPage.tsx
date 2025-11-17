import {
  Badge,
  Box,
  Button,
  FormControl,
  FormLabel,
  HStack,
  Heading,
  Input,
  Modal,
  ModalBody,
  ModalCloseButton,
  ModalContent,
  ModalFooter,
  ModalHeader,
  ModalOverlay,
  Select,
  SimpleGrid,
  Stack,
  Table,
  Tbody,
  Td,
  Text,
  Th,
  Thead,
  Tr,
  useDisclosure,
  useToast,
} from '@chakra-ui/react';
import { useState } from 'react';
import { useMutation, useQuery } from '@tanstack/react-query';
import { z } from 'zod';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { apiClient } from '../../utils/apiClient';
import type {
  AdminDashboardMetrics,
  PaginatedResponse,
  StoreSummary,
  User,
} from '../../types';

const userFiltersDefaults = {
  name: '',
  email: '',
  address: '',
  role: '',
};

const storeFiltersDefaults = {
  name: '',
  address: '',
};

const createUserSchema = z.object({
  name: z.string().min(20).max(60),
  email: z.string().email(),
  address: z.string().min(1).max(400),
  password: z
    .string()
    .regex(
      /^(?=.*[A-Z])(?=.*[!@#$%^&*()_+\-=[\]{};':"\\|,.<>/?]).{8,16}$/,
      '8-16 chars, uppercase + special char',
    ),
  role: z.enum(['admin', 'normal', 'store_owner']),
});

const createStoreSchema = z.object({
  name: z.string().min(20).max(60),
  email: z.string().email(),
  address: z.string().min(1).max(400),
  ownerId: z.string().uuid().optional().or(z.literal('')),
});

export const AdminDashboardPage = () => {
  const [userFilters, setUserFilters] = useState(userFiltersDefaults);
  const [storeFilters, setStoreFilters] = useState(storeFiltersDefaults);
  const toast = useToast();
  const createUserModal = useDisclosure();
  const createStoreModal = useDisclosure();

  const metricsQuery = useQuery({
    queryKey: ['admin', 'metrics'],
    queryFn: async () => {
      const response = await apiClient.get<AdminDashboardMetrics>(
        '/admin/dashboard',
      );
      return response.data;
    },
  });

  const usersQuery = useQuery({
    queryKey: ['admin', 'users', userFilters],
    queryFn: async () => {
      const response = await apiClient.get<PaginatedResponse<User>>(
        '/admin/users',
        { params: userFilters },
      );
      return response.data;
    },
  });

  const storesQuery = useQuery({
    queryKey: ['admin', 'stores', storeFilters],
    queryFn: async () => {
      const response = await apiClient.get<PaginatedResponse<StoreSummary>>(
        '/admin/stores',
        { params: storeFilters },
      );
      return response.data;
    },
  });

  const createUserMutation = useMutation({
    mutationFn: async (values: z.infer<typeof createUserSchema>) => {
      await apiClient.post('/admin/users', values);
    },
    onSuccess: () => {
      toast({ title: 'User created', status: 'success' });
      usersQuery.refetch();
      createUserModal.onClose();
    },
    onError: (error: any) => {
      toast({
        title: 'Failed to create user',
        description: error?.response?.data?.message ?? 'Try again later',
        status: 'error',
      });
    },
  });

  const createStoreMutation = useMutation({
    mutationFn: async (values: z.infer<typeof createStoreSchema>) => {
      await apiClient.post('/admin/stores', {
        ...values,
        ownerId: values.ownerId || undefined,
      });
    },
    onSuccess: () => {
      toast({ title: 'Store created', status: 'success' });
      storesQuery.refetch();
      createStoreModal.onClose();
    },
    onError: (error: any) => {
      toast({
        title: 'Failed to create store',
        description: error?.response?.data?.message ?? 'Try again later',
        status: 'error',
      });
    },
  });

  const metrics = metricsQuery.data;
  const users = usersQuery.data?.data ?? [];
  const stores = storesQuery.data?.data ?? [];

  const {
    register: registerUser,
    handleSubmit: handleCreateUser,
    formState: { errors: userErrors },
    reset: resetUserForm,
  } = useForm<z.infer<typeof createUserSchema>>({
    resolver: zodResolver(createUserSchema),
    defaultValues: { role: 'normal' },
  });

  const {
    register: registerStore,
    handleSubmit: handleCreateStore,
    formState: { errors: storeErrors },
    reset: resetStoreForm,
  } = useForm<z.infer<typeof createStoreSchema>>({
    resolver: zodResolver(createStoreSchema),
  });

  const handleOpenUserModal = () => {
    resetUserForm({ role: 'normal', name: '', email: '', address: '', password: '' });
    createUserModal.onOpen();
  };

  const handleOpenStoreModal = () => {
    resetStoreForm({ name: '', email: '', address: '', ownerId: '' });
    createStoreModal.onOpen();
  };

  return (
    <Stack spacing={8}>
      <HStack justify="space-between">
        <Heading size="lg">Admin dashboard</Heading>
        <HStack>
          <Button onClick={handleOpenStoreModal} colorScheme="purple">
            Add store
          </Button>
          <Button onClick={handleOpenUserModal} colorScheme="teal">
            Add user
          </Button>
        </HStack>
      </HStack>

      <SimpleGrid columns={[1, 3]} spacing={6}>
        <MetricCard label="Users" value={metrics?.totalUsers ?? 0} />
        <MetricCard label="Stores" value={metrics?.totalStores ?? 0} />
        <MetricCard label="Ratings" value={metrics?.totalRatings ?? 0} />
      </SimpleGrid>

      <Box bg="white" p={6} borderRadius="lg" shadow="xs">
        <HStack justify="space-between" mb={4}>
          <Heading size="md">User directory</Heading>
        </HStack>
        <Stack direction={['column', 'row']} spacing={4} mb={4}>
          <Input
            placeholder="Filter by name"
            value={userFilters.name}
            onChange={(e) =>
              setUserFilters((prev) => ({ ...prev, name: e.target.value }))
            }
          />
          <Input
            placeholder="Filter by email"
            value={userFilters.email}
            onChange={(e) =>
              setUserFilters((prev) => ({ ...prev, email: e.target.value }))
            }
          />
          <Select
            placeholder="Role"
            value={userFilters.role}
            onChange={(e) =>
              setUserFilters((prev) => ({ ...prev, role: e.target.value }))
            }
          >
            <option value="admin">Admin</option>
            <option value="normal">Normal</option>
            <option value="store_owner">Store owner</option>
          </Select>
          <Button onClick={() => usersQuery.refetch()}>Apply</Button>
        </Stack>
        <Table size="sm">
          <Thead bg="gray.50">
            <Tr>
              <Th>Name</Th>
              <Th>Email</Th>
              <Th>Address</Th>
              <Th>Role</Th>
            </Tr>
          </Thead>
          <Tbody>
            {users.map((user) => (
              <Tr key={user.id}>
                <Td>{user.name}</Td>
                <Td>{user.email}</Td>
                <Td>{user.address}</Td>
                <Td>
                  <Badge colorScheme={roleColor(user.role)} textTransform="capitalize">
                    {user.role.replace('_', ' ')}
                  </Badge>
                </Td>
              </Tr>
            ))}
            {users.length === 0 && (
              <Tr>
                <Td colSpan={4}>
                  <Text align="center">No users found</Text>
                </Td>
              </Tr>
            )}
          </Tbody>
        </Table>
      </Box>

      <Box bg="white" p={6} borderRadius="lg" shadow="xs">
        <HStack justify="space-between" mb={4}>
          <Heading size="md">Stores</Heading>
        </HStack>
        <HStack spacing={4} mb={4}>
          <Input
            placeholder="Filter by name"
            value={storeFilters.name}
            onChange={(e) =>
              setStoreFilters((prev) => ({ ...prev, name: e.target.value }))
            }
          />
          <Input
            placeholder="Filter by address"
            value={storeFilters.address}
            onChange={(e) =>
              setStoreFilters((prev) => ({ ...prev, address: e.target.value }))
            }
          />
          <Button onClick={() => storesQuery.refetch()}>Apply</Button>
        </HStack>
        <Table size="sm">
          <Thead bg="gray.50">
            <Tr>
              <Th>Name</Th>
              <Th>Email</Th>
              <Th>Address</Th>
              <Th>Average rating</Th>
            </Tr>
          </Thead>
          <Tbody>
            {stores.map((store) => (
              <Tr key={store.id}>
                <Td>{store.name}</Td>
                <Td>{store.email}</Td>
                <Td>{store.address}</Td>
                <Td>
                  {store.overallRating ? (
                    <Badge colorScheme="purple">
                      {store.overallRating.toFixed(2)}
                    </Badge>
                  ) : (
                    <Badge colorScheme="gray">N/A</Badge>
                  )}
                </Td>
              </Tr>
            ))}
            {stores.length === 0 && (
              <Tr>
                <Td colSpan={4}>
                  <Text align="center">No stores found</Text>
                </Td>
              </Tr>
            )}
          </Tbody>
        </Table>
      </Box>

      <Modal isOpen={createUserModal.isOpen} onClose={createUserModal.onClose} size="lg">
        <ModalOverlay />
        <ModalContent as="form" onSubmit={handleCreateUser((values) => createUserMutation.mutate(values))}>
          <ModalHeader>Create user</ModalHeader>
          <ModalCloseButton />
          <ModalBody>
            <Stack spacing={4}>
              <FormControl isInvalid={!!userErrors.name}>
                <FormLabel>Name</FormLabel>
                <Input {...registerUser('name')} />
                <FormError message={userErrors.name?.message} />
              </FormControl>
              <FormControl isInvalid={!!userErrors.email}>
                <FormLabel>Email</FormLabel>
                <Input type="email" {...registerUser('email')} />
                <FormError message={userErrors.email?.message} />
              </FormControl>
              <FormControl isInvalid={!!userErrors.address}>
                <FormLabel>Address</FormLabel>
                <Input {...registerUser('address')} />
                <FormError message={userErrors.address?.message} />
              </FormControl>
              <FormControl isInvalid={!!userErrors.password}>
                <FormLabel>Password</FormLabel>
                <Input type="password" {...registerUser('password')} />
                <FormError message={userErrors.password?.message} />
              </FormControl>
              <FormControl isInvalid={!!userErrors.role}>
                <FormLabel>Role</FormLabel>
                <Select {...registerUser('role')}>
                  <option value="admin">Admin</option>
                  <option value="normal">Normal user</option>
                  <option value="store_owner">Store owner</option>
                </Select>
                <FormError message={userErrors.role?.message} />
              </FormControl>
            </Stack>
          </ModalBody>
          <ModalFooter>
            <Button mr={3} onClick={createUserModal.onClose}>
              Cancel
            </Button>
            <Button
              colorScheme="teal"
              type="submit"
              isLoading={createUserMutation.isPending}
            >
              Save
            </Button>
          </ModalFooter>
        </ModalContent>
      </Modal>

      <Modal isOpen={createStoreModal.isOpen} onClose={createStoreModal.onClose} size="lg">
        <ModalOverlay />
        <ModalContent
          as="form"
          onSubmit={handleCreateStore((values) =>
            createStoreMutation.mutate(values),
          )}
        >
          <ModalHeader>Add store</ModalHeader>
          <ModalCloseButton />
          <ModalBody>
            <Stack spacing={4}>
              <FormControl isInvalid={!!storeErrors.name}>
                <FormLabel>Name</FormLabel>
                <Input {...registerStore('name')} />
                <FormError message={storeErrors.name?.message} />
              </FormControl>
              <FormControl isInvalid={!!storeErrors.email}>
                <FormLabel>Email</FormLabel>
                <Input type="email" {...registerStore('email')} />
                <FormError message={storeErrors.email?.message} />
              </FormControl>
              <FormControl isInvalid={!!storeErrors.address}>
                <FormLabel>Address</FormLabel>
                <Input {...registerStore('address')} />
                <FormError message={storeErrors.address?.message} />
              </FormControl>
              <FormControl isInvalid={!!storeErrors.ownerId}>
                <FormLabel>Owner (optional, must be store owner)</FormLabel>
                <Input placeholder="Owner user ID" {...registerStore('ownerId')} />
                <FormError message={storeErrors.ownerId?.message} />
              </FormControl>
            </Stack>
          </ModalBody>
          <ModalFooter>
            <Button mr={3} onClick={createStoreModal.onClose}>
              Cancel
            </Button>
            <Button
              colorScheme="purple"
              type="submit"
              isLoading={createStoreMutation.isPending}
            >
              Save
            </Button>
          </ModalFooter>
        </ModalContent>
      </Modal>
    </Stack>
  );
};

const MetricCard = ({ label, value }: { label: string; value: number }) => (
  <Box bg="white" p={6} borderRadius="xl" shadow="sm">
    <Text color="gray.500" fontSize="sm">
      {label}
    </Text>
    <Text fontSize="3xl" fontWeight="bold">
      {value.toLocaleString()}
    </Text>
  </Box>
);

const roleColor = (role: string) => {
  switch (role) {
    case 'admin':
      return 'red';
    case 'store_owner':
      return 'purple';
    default:
      return 'blue';
  }
};

const FormError = ({ message }: { message?: string }) =>
  message ? (
    <Text color="red.500" fontSize="sm">
      {message}
    </Text>
  ) : null;

