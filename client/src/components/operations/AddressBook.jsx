import {
  useRef,
  useState,
} from "react";

import {
  Plus,
  Search,
  House,
  Building2,
  MapPin,
  Phone,
  Mail,
  Pencil,
  Trash2,
  Star,
  ContactRound,
  RefreshCw,
} from "lucide-react";

import toast from "react-hot-toast";

import AddressEditor from "./AddressEditor";

import LoadingState from "../common/LoadingState";
import ErrorState from "../common/ErrorState";
import EmptyState from "../common/EmptyState";

import useAddressBook from "../../hooks/useAddressBook";

import {
  filterAddresses,
  createAddressPayload,
} from "../../utils/operationsUtils";

import {
  getApiError,
} from "../../services/api";

const ADDRESS_ICONS = {
  Home: House,
  Office: Building2,
  Other: MapPin,
};

function AddressCard({
  address,
  onEdit,
  onDelete,
  onSetDefault,
  busy,
}) {
  const Icon =
    ADDRESS_ICONS[address.type] ||
    MapPin;

  return (
    <article className="surface-card saved-address-card">
      <div className="saved-address-top">
        <div className="section-icon theme-blue">
          <Icon size={24} />
        </div>

        <div className="saved-address-labels">
          <span className="address-type-label">
            {address.type}
          </span>

          {address.isDefault && (
            <span className="default-address-label">
              <Star size={12} fill="currentColor" />
              Default
            </span>
          )}
        </div>
      </div>

      <div>
        <h3>{address.label}</h3>

        <p className="saved-address-name">
          {address.name}
        </p>
      </div>

      <div className="saved-address-contact">
        <div>
          <Phone size={15} />

          <span>{address.phone}</span>
        </div>

        {address.email && (
          <div>
            <Mail size={15} />

            <span>{address.email}</span>
          </div>
        )}
      </div>

      <div className="saved-address-location">
        <MapPin size={17} />

        <div>
          <p>{address.address}</p>

          <p>
            {address.city},
            {" "}
            {address.state}
          </p>

          <p>{address.pincode}, India</p>
        </div>
      </div>

      {address.instructions && (
        <div className="saved-address-instructions">
          <strong>Delivery instructions</strong>

          <p>{address.instructions}</p>
        </div>
      )}

      <div className="saved-address-actions">
        <button
          className="btn btn-secondary"
          type="button"
          disabled={busy}
          onClick={() =>
            onEdit(address)
          }
        >
          <Pencil size={15} />
          Edit
        </button>

        {!address.isDefault && (
          <button
            className="text-link"
            type="button"
            disabled={busy}
            onClick={() =>
              onSetDefault(address)
            }
          >
            <Star size={15} />
            Set default
          </button>
        )}

        <button
          className="icon-button address-delete-button"
          type="button"
          disabled={busy}
          aria-label={
            `Delete ${address.label}`
          }
          onClick={() =>
            onDelete(address)
          }
        >
          <Trash2 size={18} />
        </button>
      </div>
    </article>
  );
}

export default function AddressBook() {
  const book = useAddressBook();

  const [search, setSearch] =
    useState("");

  const [editor, setEditor] =
    useState(null);

  const [busy, setBusy] =
    useState(false);

  const actionLock = useRef(false);

  const addresses = filterAddresses(
    book.addresses,
    search
  );

  async function handleSave(payload) {
    if (editor?.address?._id) {
      await book.updateAddress(
        editor.address._id,
        payload
      );
    } else {
      await book.createAddress(
        payload
      );
    }

    setEditor(null);
  }

  async function handleDelete(address) {
    if (actionLock.current || editor) {
      return;
    }

    const confirmed = window.confirm(
      `Delete the saved address "${address.label}"? Existing shipment records will not be deleted.`
    );

    if (!confirmed) {
      return;
    }

    actionLock.current = true;
    setBusy(true);

    try {
      await book.deleteAddress(
        address._id
      );

      toast.success(
        "Address deleted."
      );
    } catch (error) {
      toast.error(getApiError(error));
      book.refresh();
    } finally {
      actionLock.current = false;
      setBusy(false);
    }
  }

  async function handleSetDefault(address) {
    if (actionLock.current || editor) {
      return;
    }

    actionLock.current = true;
    setBusy(true);

    try {
      await book.updateAddress(
        address._id,
        {
          ...createAddressPayload(address),
          isDefault: true,
        }
      );

      toast.success(
        "Default address updated."
      );
    } catch (error) {
      toast.error(getApiError(error));
      book.refresh();
    } finally {
      actionLock.current = false;
      setBusy(false);
    }
  }

  return (
    <div className="operations-address-book">
      <div className="operations-section-toolbar">
        <div>
          <h2>Saved addresses</h2>

          <p>
            Manage reusable pickup and
            delivery contacts.
          </p>
        </div>

        <div className="operations-toolbar-actions">
          <button
            type="button"
            className="btn btn-secondary"
            disabled={
              book.loading ||
              busy ||
              Boolean(editor)
            }
            onClick={book.refresh}
          >
            <RefreshCw size={16} />
            Refresh
          </button>

          <button
            type="button"
            className="btn btn-primary"
            disabled={
              busy ||
              Boolean(editor)
            }
            onClick={() =>
              setEditor({
                mode: "create",
                address: null,
              })
            }
          >
            <Plus size={18} />
            Add address
          </button>
        </div>
      </div>

      {editor && (
        <AddressEditor
          key={
            editor.address?._id ||
            "new-address"
          }
          address={editor.address}
          onSave={handleSave}
          onCancel={() => {
            setEditor(null);
            book.refresh();
          }}
        />
      )}

      <div className="surface-card address-search-panel">
        <div className="operations-search">
          <Search size={19} />

          <input
            value={search}
            onChange={(event) =>
              setSearch(event.target.value)
            }
            placeholder="Search name, city, label or PIN code..."
            aria-label="Search saved addresses"
          />
        </div>

        <span>
          {addresses.length} saved address(es)
        </span>
      </div>

      {book.loading && (
        <section className="surface-card">
          <LoadingState message="Loading address book..." />
        </section>
      )}

      {book.error && (
        <section className="surface-card">
          <ErrorState
            message={book.error}
            onRetry={book.refresh}
          />
        </section>
      )}

      {!book.loading &&
        !book.error &&
        addresses.length === 0 && (
          <section className="surface-card">
            <EmptyState
              icon={ContactRound}
              title="No saved addresses found"
              description="Create a saved address or change your search term."
            />
          </section>
        )}

      {!book.loading &&
        !book.error && (
          <div className="saved-address-grid">
            {addresses.map((address) => (
              <AddressCard
                key={address._id}
                address={address}
                onEdit={(selected) =>
                  setEditor({
                    mode: "edit",
                    address: selected,
                  })
                }
                onDelete={handleDelete}
                onSetDefault={
                  handleSetDefault
                }
                busy={
                  busy ||
                  Boolean(editor)
                }
              />
            ))}
          </div>
        )}

      <div className="booking-info-strip">
        <ContactRound size={20} />

        <p>
          Saved addresses can be selected
          directly from the Shipment Booking
          page. Editing or deleting an address
          does not modify previously booked
          shipment contact records.
        </p>
      </div>
    </div>
  );
}