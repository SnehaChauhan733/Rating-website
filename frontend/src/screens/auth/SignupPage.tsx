import {
  Box,
  Button,
  FormControl,
  FormLabel,
  Heading,
  Input,
  Stack,
  Text,
  Textarea,
  useToast,
} from '@chakra-ui/react';
import { Link, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import { useAuth } from '../../state/AuthContext';

const PASSWORD_REGEX =
  /^(?=.*[A-Z])(?=.*[!@#$%^&*()_+\-=[\]{};':"\\|,.<>/?]).{8,16}$/;

const signupSchema = z.object({
  name: z
    .string()
    .min(20, 'Name must be at least 20 characters')
    .max(60, 'Name must be under 60 characters'),
  email: z.string().email('Please enter a valid email'),
  address: z
    .string()
    .min(1, 'Address is required')
    .max(400, 'Address must be under 400 characters'),
  password: z
    .string()
    .regex(
      PASSWORD_REGEX,
      '8-16 chars, at least one uppercase and one special character',
    ),
});

type SignupFormValues = z.infer<typeof signupSchema>;

export const SignupPage = () => {
  const { signup } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<SignupFormValues>({
    resolver: zodResolver(signupSchema),
  });

  const onSubmit = async (values: SignupFormValues) => {
    try {
      await signup(values);
      toast({
        title: 'Welcome aboard!',
        status: 'success',
      });
      navigate('/stores');
    } catch (error: any) {
      toast({
        title: 'Signup failed',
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
        maxW="640px"
      >
        <Stack spacing={6}>
          <Box>
            <Heading size="lg">Create account</Heading>
            <Text color="gray.500">
              Join the platform to rate and explore stores
            </Text>
          </Box>
          <Stack as="form" spacing={4} onSubmit={handleSubmit(onSubmit)}>
            <FormControl isInvalid={!!errors.name}>
              <FormLabel>Full name</FormLabel>
              <Input {...register('name')} />
              {errors.name && (
                <Text color="red.500" fontSize="sm">
                  {errors.name.message}
                </Text>
              )}
            </FormControl>
            <FormControl isInvalid={!!errors.email}>
              <FormLabel>Email</FormLabel>
              <Input type="email" {...register('email')} />
              {errors.email && (
                <Text color="red.500" fontSize="sm">
                  {errors.email.message}
                </Text>
              )}
            </FormControl>
            <FormControl isInvalid={!!errors.address}>
              <FormLabel>Address</FormLabel>
              <Textarea {...register('address')} rows={3} />
              {errors.address && (
                <Text color="red.500" fontSize="sm">
                  {errors.address.message}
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
            <Button
              type="submit"
              colorScheme="teal"
              size="lg"
              isLoading={isSubmitting}
            >
              Sign up
            </Button>
          </Stack>
          <Text textAlign="center" color="gray.600">
            Already have an account?{' '}
            <Button as={Link} to="/login" variant="link" colorScheme="teal">
              Sign in
            </Button>
          </Text>
        </Stack>
      </Box>
    </Box>
  );
};

