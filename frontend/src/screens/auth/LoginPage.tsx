import {
  Box,
  Button,
  Heading,
  Input,
  Stack,
  Text,
  useToast,
  FormControl,
  FormLabel,
} from '@chakra-ui/react';
import { Link, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import { useAuth } from '../../state/AuthContext';

const loginSchema = z.object({
  email: z.string().email('Please enter a valid email'),
  password: z.string().min(1, 'Password is required'),
});

type LoginFormValues = z.infer<typeof loginSchema>;

export const LoginPage = () => {
  const { login } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
  });

  const onSubmit = async (values: LoginFormValues) => {
    try {
      await login(values);
      toast({
        title: 'Welcome back!',
        status: 'success',
      });
      navigate('/');
    } catch (error: any) {
      toast({
        title: 'Failed to login',
        description: error?.response?.data?.message ?? 'Please try again',
        status: 'error',
      });
    }
  };

  return (
    <Box
      minH="100vh"
      display="flex"
      alignItems="center"
      justifyContent="center"
      bg="gray.50"
    >
      <Box
        bg="white"
        p={10}
        rounded="xl"
        shadow="lg"
        w="full"
        maxW="480px"
      >
        <Stack spacing={6}>
          <Box>
            <Heading size="lg">Sign in</Heading>
            <Text color="gray.500">Access your store ratings workspace</Text>
          </Box>
          <Stack as="form" spacing={4} onSubmit={handleSubmit(onSubmit)}>
            <FormControl isInvalid={!!errors.email}>
              <FormLabel>Email</FormLabel>
              <Input type="email" {...register('email')} />
              {errors.email && (
                <Text color="red.500" fontSize="sm">
                  {errors.email.message}
                </Text>
              )}
            </FormControl>
            <FormControl isInvalid={!!errors.password}>
              <FormLabel>Password</FormLabel>
              <Input type="password" {...register('password')} />
              {errors.password && (
                <Text color="red.500" fontSize="sm">
                  {errors.password.message}
                </Text>
              )}
            </FormControl>
            <Button type="submit" colorScheme="teal" isLoading={isSubmitting}>
              Sign in
            </Button>
          </Stack>
          <Text textAlign="center" color="gray.600">
            Need an account?{' '}
            <Button as={Link} to="/signup" variant="link" colorScheme="teal">
              Sign up
            </Button>
          </Text>
        </Stack>
      </Box>
    </Box>
  );
};

