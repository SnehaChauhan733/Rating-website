import {
  Badge,
  Box,
  Button,
  HStack,
  Heading,
  IconButton,
  Input,
  NumberDecrementStepper,
  NumberIncrementStepper,
  NumberInput,
  NumberInputField,
  NumberInputStepper,
  Table,
  Tbody,
  Td,
  Th,
  Thead,
  Tr,
  Text,
  VStack,
  useToast,
} from '@chakra-ui/react';
import { useMemo, useState } from 'react';
import { useMutation, useQuery } from '@tanstack/react-query';
import { FiRefreshCw } from 'react-icons/fi';
import { apiClient } from '../../utils/apiClient';
import type { PaginatedResponse, StoreSummary } from '../../types';
import { useAuth } from '../../state/AuthContext';

interface StoreFilters {
  name?: string;
  address?: string;
}

export const StoresPage = () => {
  const [filters, setFilters] = useState<StoreFilters>({});
  const [ratingDrafts, setRatingDrafts] = useState<Record<string, number>>({});
  const { user } = useAuth();
  const toast = useToast();

  const { data, isLoading, refetch, isFetching } = useQuery({
    queryKey: ['stores', filters],
    queryFn: async () => {
      const response = await apiClient.get<PaginatedResponse<StoreSummary>>(
        '/stores',
        { params: filters },
      );
      return response.data;
    },
  });

  const mutation = useMutation({
    mutationFn: async ({
      storeId,
      score,
    }: {
      storeId: string;
      score: number;
    }) => {
      await apiClient.post(`/stores/${storeId}/ratings`, { score });
    },
    onSuccess: () => {
      toast({ title: 'Rating saved', status: 'success' });
      refetch();
    },
    onError: (error: any) => {
      toast({
        title: 'Failed to submit rating',
        description: error?.response?.data?.message ?? 'Try again later',
        status: 'error',
      });
    },
  });

  const handleRate = (storeId: string) => {
    const score =
      ratingDrafts[storeId] ??
      data?.data.find((store) => store.id === storeId)?.userRating ??
      1;
    mutation.mutate({ storeId, score });
  };

  const stores = useMemo(() => data?.data ?? [], [data]);

  return (
    <Box>
      <HStack justify="space-between" mb={6}>
        <Box>
          <Heading size="lg">Store Directory</Heading>
          <Text color="gray.500">Submit and manage your store ratings</Text>
        </Box>
        <IconButton
          aria-label="Refresh"
          icon={<FiRefreshCw />}
          onClick={() => refetch()}
          isLoading={isFetching}
        />
      </HStack>

      <HStack spacing={4} mb={6}>
        <Input
          placeholder="Search by name"
          value={filters.name ?? ''}
          onChange={(e) => setFilters((prev) => ({ ...prev, name: e.target.value }))}
        />
        <Input
          placeholder="Search by address"
          value={filters.address ?? ''}
          onChange={(e) =>
            setFilters((prev) => ({ ...prev, address: e.target.value }))
          }
        />
        <Button onClick={() => refetch()} colorScheme="teal">
          Apply filters
        </Button>
      </HStack>

      <Box bg="white" borderRadius="lg" shadow="xs" overflow="hidden">
        <Table variant="simple">
          <Thead bg="gray.50">
            <Tr>
              <Th>Name</Th>
              <Th>Address</Th>
              <Th isNumeric>Overall rating</Th>
              <Th isNumeric>Your rating</Th>
              <Th />
            </Tr>
          </Thead>
          <Tbody>
            {isLoading ? (
              <Tr>
                <Td colSpan={5}>
                  <Text align="center" py={8}>
                    Loading stores...
                  </Text>
                </Td>
              </Tr>
            ) : stores.length === 0 ? (
              <Tr>
                <Td colSpan={5}>
                  <Text align="center" py={8}>
                    No stores found
                  </Text>
                </Td>
              </Tr>
            ) : (
              stores.map((store) => (
                <Tr key={store.id}>
                  <Td>
                    <VStack align="flex-start" spacing={1}>
                      <Text fontWeight="semibold">{store.name}</Text>
                      <Text fontSize="sm" color="gray.500">
                        {store.email}
                      </Text>
                    </VStack>
                  </Td>
                  <Td>{store.address}</Td>
                  <Td isNumeric>
                    {store.overallRating ? (
                      <Badge colorScheme="purple">
                        {store.overallRating.toFixed(1)} / 5 ({store.ratingCount})
                      </Badge>
                    ) : (
                      <Badge colorScheme="gray">No ratings</Badge>
                    )}
                  </Td>
                  <Td>
                    <NumberInput
                      size="sm"
                      min={1}
                      max={5}
                      step={1}
                      value={
                        ratingDrafts[store.id] ??
                        store.userRating ??
                        undefined
                      }
                      onChange={(_, valueNumber) =>
                        setRatingDrafts((prev) => ({
                          ...prev,
                          [store.id]: valueNumber,
                        }))
                      }
                    >
                      <NumberInputField />
                      <NumberInputStepper>
                        <NumberIncrementStepper />
                        <NumberDecrementStepper />
                      </NumberInputStepper>
                    </NumberInput>
                  </Td>
                  <Td>
                    <Button
                      size="sm"
                      colorScheme="teal"
                      onClick={() => handleRate(store.id)}
                      isLoading={mutation.isPending}
                      isDisabled={user?.role !== 'normal'}
                    >
                      Save rating
                    </Button>
                  </Td>
                </Tr>
              ))
            )}
          </Tbody>
        </Table>
      </Box>
    </Box>
  );
};

