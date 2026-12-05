import pytest
from pydantic import ValidationError

from app.schemas.customer import CustomerCreate, CustomerUpdate


def test_customer_create_normalizes_fields():
    customer = CustomerCreate(
        name="  Acme Ltd  ",
        email="  SALES@ACME.COM  ",
        phone="  123456789  ",
        company="  Acme  ",
    )

    assert customer.name == "Acme Ltd"
    assert customer.email == "sales@acme.com"
    assert customer.phone == "123456789"
    assert customer.company == "Acme"


def test_customer_name_cannot_be_empty():
    with pytest.raises(ValidationError):
        CustomerCreate(name="   ")


def test_customer_email_must_be_valid():
    with pytest.raises(ValidationError):
        CustomerCreate(name="Acme", email="not-an-email")


def test_customer_update_supports_partial_updates():
    customer = CustomerUpdate(company="  Acme Group  ")

    assert customer.company == "Acme Group"
    assert customer.name is None


def test_customer_update_rejects_null_name():
    with pytest.raises(ValidationError):
        CustomerUpdate(name=None)


def test_customer_update_rejects_empty_name():
    with pytest.raises(ValidationError):
        CustomerUpdate(name="   ")


def test_customer_notes_have_a_maximum_length():
    with pytest.raises(ValidationError):
        CustomerCreate(name="Acme", notes="x" * 5001)
