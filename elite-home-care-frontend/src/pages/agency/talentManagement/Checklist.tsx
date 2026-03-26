import React, { useState, useEffect, useRef } from 'react';
import Footer from '../../../components/layouts/Footer';
import Header from '../../../components/layouts/Header';
import Sidebar from '../../../components/layouts/Sidebar';

import CustomButton from '../../../components/common/CustomButton';
import InputField from '../../../components/common/InputField';
import { useGlobalChecklist } from '../../../hooks/useGlobalChecklist';

const Checklist: React.FC = () => {
  const { items, isLoading, isLoadingMore, isError, hasMore, loadMore, addItem } =
    useGlobalChecklist();
  const [newItemText, setNewItemText] = useState('');
  const loaderRef = useRef<HTMLLIElement>(null);

  const handleNewItemChange = (value: string) => {
    setNewItemText(value);
  };

  const handleAddItem = async () => {
    const text = newItemText.trim();
    if (text) {
      const result = await addItem(text);
      if (result) {
        setNewItemText('');
      }
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      handleAddItem();
    }
  };

  // Intersection Observer for infinite scroll
  useEffect(() => {
    const observer = new IntersectionObserver(
      entries => {
        if (entries[0].isIntersecting && hasMore && !isLoadingMore && !isLoading) {
          loadMore();
        }
      },
      { threshold: 0.1 }
    );

    if (loaderRef.current) {
      observer.observe(loaderRef.current);
    }

    return () => {
      if (loaderRef.current) {
        observer.unobserve(loaderRef.current);
      }
    };
  }, [hasMore, isLoadingMore, isLoading, loadMore]);

  const renderChecklistItems = () => {
    if (isLoading) {
      return (
        <li>
          <div className="text-center py-3">Loading checklist items...</div>
        </li>
      );
    }

    if (isError) {
      return (
        <li>
          <div className="text-center py-3 text-danger">
            Error loading checklist items
          </div>
        </li>
      );
    }

    if (!items || items.length === 0) {
      return (
        <li>
          <div className="text-center py-3 text-muted">
            No checklist items found
          </div>
        </li>
      );
    }

    return items.map(item => (
      <li key={item.id}>
        <div className="checklist-item">
          <span>{item.checkpoint || 'Checklist item'}</span>
        </div>
      </li>
    ));
  };
  return (
    <div className="wrapper">
      <Sidebar />
      <div className="main">
        <Header />
        <main className="content">
          <div className="container-fluid">
            <div className="dashboard-title">
              <h1 className="h3">Checklist</h1>
            </div>
            <div className="com-management-tab ss-tab-style">
              <div className="checklist-page-tab-content">
                <div className="common-tab-wrap">
                  <div className="common-tab-header">
                    <div className="common-tab-user">
                      <div className="common-tab-user-dtls">
                        <h3>Global Checklist</h3>
                      </div>
                    </div>
                  </div>
                  <div className="common-tab-body p-30">
                    <div className="ss-checklist-holder">
                      <div
                        style={{
                          maxHeight: '500px',
                          overflowY: 'auto',
                          paddingRight: '10px',
                          marginBottom: '20px',
                        }}
                      >
                        <ul style={{ marginBottom: '0' }}>
                          {renderChecklistItems()}
                          {(isLoadingMore || (hasMore && !isLoading)) && (
                            <li ref={loaderRef}>
                              <div className="text-center py-3">
                                {isLoadingMore ? 'Loading more items...' : ''}
                              </div>
                            </li>
                          )}
                        </ul>
                      </div>
                      <div className="ss-add-item-wrap">
                        <InputField
                          name="Add new item"
                          id="add-checklist-item"
                          value={newItemText}
                          onChange={e => handleNewItemChange(e.target.value)}
                          onKeyPress={e => handleKeyPress(e)}
                          type="text"
                          placeholder="Add new item"
                          className="form-control no-icon"
                        />
                        <CustomButton
                          lable="Add"
                          onClick={() => handleAddItem()}
                        />
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </main>
        <Footer />
      </div>
    </div>
  );
};

export default Checklist;
