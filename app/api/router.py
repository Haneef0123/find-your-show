import strawberry
from strawberry.fastapi import GraphQLRouter
from app.api.schema import schema
from app.core.context import get_context

graphql_app = GraphQLRouter(schema, context_getter=get_context)
