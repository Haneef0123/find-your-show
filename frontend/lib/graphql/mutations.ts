import { gql } from '@apollo/client';

export const REGISTER_USER = gql`
  mutation RegisterUser($input: RegisterUserInput!) {
    registerUser(input: $input) {
      ... on AuthSuccess {
        token
        user {
          id
          username
          email
        }
      }
      ... on AuthError {
        message
      }
    }
  }
`;

export const LOGIN = gql`
  mutation Login($input: LoginInput!) {
    login(input: $input) {
      ... on AuthSuccess {
        token
        user {
          id
          username
          email
        }
      }
      ... on AuthError {
        message
      }
    }
  }
`;
