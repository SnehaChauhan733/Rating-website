import {
  Badge,
  Box,
  Heading,
  SimpleGrid,
  Table,
  Tbody,
  Td,
  Th,
  Thead,
  Tr,
  Text,
} from '@chakra-ui/react';
import { useQuery } from '@tanstack/react-query';
import { apiClient } from '../../utils/apiClient';
import type { OwnerDashboardItem } from '../../types';

export const OwnerDashboardPage = () => {
  const { data, isLoading } = useQuery({
    queryKey: ['owner', 'dashboard'],
    queryFn: async () => {
      const response = await apiClient.get<OwnerDashboardItem[]>(
        '/owner/dashboard',
      );
      return response.data;
    },
  });

  if (isLoading) {
    return <Text>Loading...</Text>;
  }

  if (!data || data.length === 0) {
    return <Text>No stores linked to your owner account yet.</Text>;
  }

  return (
    <SimpleGrid spacing={6} columns={1}>
      {data.map((item) => (
        <Box key={item.store.id} bg="white" p={6} borderRadius="lg" shadow="xs">
          <Heading size="md" mb={2}>
            {item.store.name}
          </Heading>
          <Text color="gray.500" mb={4}>
            {item.store.address}
          </Text>
          <Badge colorScheme="purple" mb={4}>
            Average rating:{' '}
            {item.averageRating ? item.averageRating.toFixed(2) : 'N/A'}
          </Badge>

          <Table size="sm">
            <Thead bg="gray.50">
              <Tr>
                <Th>User</Th>
                <Th>Email</Th>
                <Th isNumeric>Score</Th>
                <Th>Submitted</Th>
              </Tr>
            </Thead>
            <Tbody>
              {item.ratings.map((rating) => (
                <Tr key={rating.id}>
                  <Td>{rating.user.name}</Td>
                  <Td>{rating.user.email}</Td>
                  <Td isNumeric>{rating.score}</Td>
                  <Td>{new Date(rating.submittedAt).toLocaleDateString()}</Td>
                </Tr>
              ))}
              {item.ratings.length === 0 && (
                <Tr>
                  <Td colSpan={4}>
                    <Text align="center">No ratings received yet</Text>
                  </Td>
                </Tr>
              )}
            </Tbody>
          </Table>
        </Box>
      ))}
    </SimpleGrid>
  );
};

