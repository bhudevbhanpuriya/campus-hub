



asyncpg.connect(
    user=username,
    password=password,
)



# Cache key pattern
user:{user_id}:permissions  →  set of permission names

# Invalidation triggers
# 1. Admin assigns or removes a role from a user
# 2. Admin modifies permissions of a role
# → delete cache key for all affected users

