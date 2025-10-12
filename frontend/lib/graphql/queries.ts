import { gql } from '@apollo/client';

export const GET_RECOMMENDATIONS = gql`
  query GetRecommendations($timeAvailable: Int!) {
    recommendations(timeAvailable: $timeAvailable) {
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
