import { gql } from '@apollo/client';

export const GET_RECOMMENDATIONS = gql`
  query GetRecommendations($timeAvailable: Int!, $genre: String) {
    recommendations(timeAvailable: $timeAvailable, genre: $genre) {
      id
      name
      overview
      posterPath
      episodeRunTime
    }
  }
`;

export const GET_ME = gql`
  query GetMe {
    me {
      id
      username
      email
    }
  }
`;
