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

export const GET_SHOW_DETAILS = gql`
  query GetShowDetails($showId: String!) {
    showDetails(showId: $showId) {
      id
      title
      year
      overview
      runtime
      network
      status
      rating
      votes
      genres
      country
      language
      airedEpisodes
      posterPath
      trailer
      homepage
      certification
      cast {
        name
        character
        episodeCount
      }
      crew {
        name
        job
        department
        episodeCount
      }
      seasons {
        number
        title
        episodeCount
        airedEpisodes
        overview
        rating
      }
    }
  }
`;
