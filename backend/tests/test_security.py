import uuid

import jwt

from app.core.security import (
    create_access_token,
    decode_access_token,
    hash_password,
    verify_password,
)


def test_password_hashing():
    password = "RelayOS_Test_Password_2026!"

    hashed = hash_password(password)

    assert hashed != password
    assert verify_password(password, hashed)
    assert not verify_password("WrongPassword!", hashed)


def test_access_token_creation_and_decoding():
    user_id = str(uuid.uuid4())

    token = create_access_token(subject=user_id)
    payload = decode_access_token(token)

    assert payload["sub"] == user_id
    assert "exp" in payload
    assert "iat" in payload


def test_invalid_token_is_rejected():
    try:
        decode_access_token("invalid.token.value")
        assert False, "Invalid token should have been rejected"
    except jwt.InvalidTokenError:
        pass
