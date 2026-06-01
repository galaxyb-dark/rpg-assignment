import gql from 'graphql-tag'

export const AUTH_USER_FIELDS = gql`
  fragment AuthUserFields on User {
    id
    name
    email
  }
`

export const BLOG_POST_FIELDS = gql`
  fragment BlogPostFields on BlogPost {
    id
    content
    createdAt
    author {
      id
      name
      email
    }
  }
`

export const REGISTER_MUTATION = gql`
  ${AUTH_USER_FIELDS}
  mutation Register($input: RegisterInput!) {
    register(input: $input) {
      accessToken
      user {
        ...AuthUserFields
      }
    }
  }
`

export const LOGIN_MUTATION = gql`
  ${AUTH_USER_FIELDS}
  mutation Login($input: LoginInput!) {
    login(input: $input) {
      accessToken
      user {
        ...AuthUserFields
      }
    }
  }
`

export const ME_QUERY = gql`
  ${AUTH_USER_FIELDS}
  query Me {
    me {
      ...AuthUserFields
    }
  }
`

export const BLOG_POSTS_QUERY = gql`
  ${BLOG_POST_FIELDS}
  query BlogPosts {
    blogPosts {
      ...BlogPostFields
    }
  }
`

export const CREATE_BLOG_POST_MUTATION = gql`
  ${BLOG_POST_FIELDS}
  mutation CreateBlogPost($input: CreateBlogPostInput!) {
    createBlogPost(input: $input) {
      ...BlogPostFields
    }
  }
`

export const BLOG_PUBLISHED_SUBSCRIPTION = gql`
  ${BLOG_POST_FIELDS}
  subscription BlogPublished {
    blogPublished {
      ...BlogPostFields
    }
  }
`
