import { Box, Button, Heading, Text } from '@chakra-ui/react';
import { Link } from 'react-router-dom';

export const NotFoundPage = () => (
  <Box textAlign="center" py={20}>
    <Heading size="2xl" mb={4}>
      404
    </Heading>
    <Text color="gray.500" mb={6}>
      The page you’re looking for does not exist.
    </Text>
    <Button as={Link} to="/" colorScheme="teal">
      Go back home
    </Button>
  </Box>
);

